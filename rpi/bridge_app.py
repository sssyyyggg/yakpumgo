import queue
import threading
import time
from datetime import datetime, timedelta, timezone

try:
    import RPi.GPIO as GPIO
except Exception:
    GPIO = None

try:
    from gpiozero import LED as GpiozeroLED
    from gpiozero.pins.lgpio import LGPIOFactory
except Exception:
    GpiozeroLED = None
    LGPIOFactory = None

from backend_api import BackendApiClient
from sensor_bridge import SensorBridge

PORT = "/dev/ttyAMA0"   # 당신 환경에서 검증된 포트
BAUD = 9600
ABNORMAL_LOW = 12.0 # 온도이상 최저기준
ABNORMAL_HIGH = 28.0 # 온도이상 최고기준
EVENT_THRESHOLD_S = 0.0 # 이벤트 전송 임계값(초)
UNLOCK_COOLDOWN_S = 2.0
LED_BCM_PIN = 18
LED_ACTIVE_HIGH = True
LED_GPIO_READY = False
LED_BACKEND = "none"
LED_GZ = None
RFID_USER_IDS = {
    "60E04A1A": "1",
    "9DB8D22D": "2",
    "00029A7C": "3",
    "62F6162B": "4",
}


def _fetch_user_info(api: BackendApiClient, uid: str) -> dict:
    user_id = RFID_USER_IDS.get(uid)
    if not user_id:
        return {"name": None, "role": "UNAUTHORIZED", "user_id": None}
    try:
        data = api.post_user_tag(user_id)
        return {"name": data.get("name"), "role": data.get("role"), "user_id": user_id}
    except Exception as exc:
        return {
            "name": None,
            "role": "LOOKUP_FAILED",
            "user_id": user_id,
            "error": str(exc),
        }


def _start_lookup_worker(
    api: BackendApiClient,
    work_q: "queue.Queue[str]",
    cache: dict,
    inflight: set,
    lock: threading.Lock,
) -> None:
    def worker() -> None:
        while True:
            uid = work_q.get()
            info = _fetch_user_info(api, uid)
            with lock:
                cache[uid] = {"info": info, "ts": time.time()}
                inflight.discard(uid)
            work_q.task_done()

    t = threading.Thread(target=worker, daemon=True)
    t.start()


def _request_lookup(
    uid: str,
    work_q: "queue.Queue[str]",
    cache: dict,
    inflight: set,
    lock: threading.Lock,
    ttl_s: float = 5.0,
) -> None:
    now = time.time()
    with lock:
        entry = cache.get(uid)
        if entry and (now - entry.get("ts", 0.0)) < ttl_s:
            return
        if uid in inflight:
            return
        inflight.add(uid)
    work_q.put(uid)


def _get_cached_info(uid: str, cache: dict, lock: threading.Lock) -> dict | None:
    with lock:
        entry = cache.get(uid)
        return entry.get("info") if entry else None


def _is_authorized(info: dict | None) -> bool:
    if not info:
        return False
    role = info.get("role")
    if role in ("UNAUTHORIZED", "LOOKUP_FAILED"):
        return False
    if role is None and not info.get("name"):
        return False
    return True


def _timestamp_utc() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def _set_led(on: bool) -> None:
    if not LED_GPIO_READY:
        return
    level = on
    if not LED_ACTIVE_HIGH:
        level = not on
    if LED_BACKEND == "rpi_gpio":
        GPIO.output(LED_BCM_PIN, GPIO.HIGH if level else GPIO.LOW)
    elif LED_BACKEND == "gpiozero" and LED_GZ is not None:
        if level:
            LED_GZ.on()
        else:
            LED_GZ.off()


def _coerce_bool(value) -> bool | None:
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)) and value in (0, 1):
        return bool(value)
    if isinstance(value, str):
        v = value.strip().lower()
        if v in ("true", "1", "yes", "y", "on"):
            return True
        if v in ("false", "0", "no", "n", "off"):
            return False
    return None


def _avg_first_four_temps(dht: list[dict]) -> float | None:
    temps = [x.get("t") for x in dht if isinstance(x.get("t"), (int, float))]
    if len(temps) < 4:
        return None
    temps = temps[:4]
    return sum(temps) / 4.0


def run() -> None:
    global LED_GPIO_READY, LED_BACKEND, LED_GZ
    bridge = SensorBridge(PORT, BAUD, timeout=1.0)
    print(f"[OK] Listening on {PORT} @ {BAUD} bps")
    api = BackendApiClient()
    if GPIO is None:
        print("[WARN] RPi.GPIO not available; trying gpiozero/lgpio.")
    else:
        try:
            GPIO.setmode(GPIO.BCM)
            GPIO.setup(LED_BCM_PIN, GPIO.OUT, initial=GPIO.LOW)
            LED_GPIO_READY = True
            LED_BACKEND = "rpi_gpio"
            print(f"[OK] LED ready on BCM {LED_BCM_PIN}")
        except Exception as exc:
            print(f"[WARN] RPi.GPIO init failed; trying gpiozero/lgpio: {exc}")
            LED_GPIO_READY = False

    if not LED_GPIO_READY and GpiozeroLED is not None and LGPIOFactory is not None:
        try:
            factory = LGPIOFactory()
            LED_GZ = GpiozeroLED(LED_BCM_PIN, pin_factory=factory)
            LED_GPIO_READY = True
            LED_BACKEND = "gpiozero"
            print(f"[OK] LED ready on BCM {LED_BCM_PIN} (gpiozero/lgpio)")
        except Exception as exc:
            print(f"[WARN] gpiozero/lgpio init failed; LED control disabled: {exc}")
    user_cache: dict = {}
    inflight: set = set()
    cache_lock = threading.Lock()
    work_q: "queue.Queue[str]" = queue.Queue()
    _start_lookup_worker(api, work_q, user_cache, inflight, cache_lock)

    abnormal_start_ts: float | None = None
    abnormal_start_log_id: int | None = None
    abnormal_event_sent = False
    last_unlock_uid: str | None = None
    last_unlock_ts = 0.0

    for obj in bridge.iter_messages():
        if obj.get("type") == "boot":
            print("[BOOT]", obj.get("msg"))
            continue

        if obj.get("type") == "rfid_event":
            uid = obj.get("uid")
            if not uid:
                print("RFID EVENT: uid=None")
                continue
            _request_lookup(uid, work_q, user_cache, inflight, cache_lock)
            info = _get_cached_info(uid, user_cache, cache_lock)
            if not info:
                print(f"RFID EVENT: uid={uid} lookup=PENDING")
                continue
            name = info.get("name")
            role = info.get("role")
            user_id = info.get("user_id")
            if role == "UNAUTHORIZED":
                print(f"RFID EVENT: uid={uid} user=UNAUTHORIZED")
            elif role == "LOOKUP_FAILED":
                print(f"RFID EVENT: uid={uid} user_id={user_id} lookup=FAILED")
            else:
                print(f"RFID EVENT: uid={uid} user_id={user_id} name={name} role={role}")
                if _is_authorized(info):
                    now = time.time()
                    if uid != last_unlock_uid or (now - last_unlock_ts) >= UNLOCK_COOLDOWN_S:
                        try:
                            bridge.send_unlock()
                            last_unlock_uid = uid
                            last_unlock_ts = now
                            print(f"[OK] Door unlock requested: uid={uid}")
                        except Exception as exc:
                            print(f"[WARN] Door unlock failed: uid={uid} err={exc}")
            continue

        if obj.get("type") == "telemetry":
            ms = obj.get("ms")
            dht = obj.get("dht", [])
            reed = obj.get("reed", {})
            rfid = obj.get("rfid", {})

            temps = [x.get("t") for x in dht if isinstance(x.get("t"), (int, float))]
            hums = [x.get("h") for x in dht if isinstance(x.get("h"), (int, float))]
            t_avg = sum(temps) / len(temps) if temps else None
            h_avg = sum(hums) / len(hums) if hums else None
            t_avg_4 = _avg_first_four_temps(dht)

            uid = rfid.get("uid")
            info = None
            if uid is not None:
                _request_lookup(uid, work_q, user_cache, inflight, cache_lock)
                info = _get_cached_info(uid, user_cache, cache_lock)
                if _is_authorized(info):
                    now = time.time()
                    if uid != last_unlock_uid or (now - last_unlock_ts) >= UNLOCK_COOLDOWN_S:
                        try:
                            bridge.send_unlock()
                            last_unlock_uid = uid
                            last_unlock_ts = now
                            print(f"[OK] Door unlock requested (telemetry): uid={uid}")
                        except Exception as exc:
                            print(f"[WARN] Door unlock failed (telemetry): uid={uid} err={exc}")

            print("=== TELEMETRY ===")
            print(f"ms: {ms}")
            for i, x in enumerate(dht, start=1):
                print(f"  DHT{i}: T={x.get('t')}C  H={x.get('h')}%")
            print(f"  AVG : T={t_avg}C  H={h_avg}%")
            print(f"  AVG4: T={t_avg_4}C")
            print(f"  REED: raw={reed.get('raw')} doorClosed={reed.get('doorClosed')}")
            door_closed = _coerce_bool(reed.get("doorClosed"))
            if door_closed is False:
                _set_led(True)
            elif door_closed is True:
                _set_led(False)
            if uid is None:
                print(f"  RFID: uid={uid}")
            else:
                if not info:
                    print(f"  RFID: uid={uid} lookup=PENDING")
                else:
                    role = info.get("role")
                    name = info.get("name")
                    if role == "UNAUTHORIZED":
                        print(f"  RFID: uid={uid} user=UNAUTHORIZED")
                    elif role == "LOOKUP_FAILED":
                        print(f"  RFID: uid={uid} user=LOOKUP_FAILED")
                    elif name or role:
                        print(f"  RFID: uid={uid} name={name} role={role}")
                    else:
                        print(f"  RFID: uid={uid}")
            print()

            if t_avg_4 is None:
                print("[WARN] Temperature device post skipped (need 4 sensor values).")
                continue

            payload = {
                "temperature": t_avg_4,
                "recorded_at": _timestamp_utc(),
                "is_abnormal": t_avg_4 <= ABNORMAL_LOW or t_avg_4 >= ABNORMAL_HIGH,
            }
            try:
                print(f"[DEBUG] Temperature device post payload: {payload}")
                resp = api.post_temperature_device(payload)
                print(f"[OK] Temperature device logged: {payload}")
                print(f"[DEBUG] Temperature device post response: {resp}")
            except Exception as exc:
                print(f"[WARN] Temperature device post failed: {exc}")
                continue

            is_abnormal = payload["is_abnormal"]
            if not is_abnormal:
                if abnormal_start_ts is not None:
                    print(
                        "[INFO] Temperature back to normal. "
                        f"Clearing abnormal tracking (start_log_id={abnormal_start_log_id})."
                    )
                abnormal_start_ts = None
                abnormal_start_log_id = None
                abnormal_event_sent = False
                continue

            now = time.time()
            temp_log_id = resp.get("temp_log_id")
            if abnormal_start_ts is None:
                abnormal_start_ts = now
                if isinstance(temp_log_id, int):
                    abnormal_start_log_id = temp_log_id
                elif isinstance(temp_log_id, str) and temp_log_id.isdigit():
                    abnormal_start_log_id = int(temp_log_id)
                else:
                    abnormal_start_log_id = None
                print(
                    "[INFO] Temperature abnormal started. "
                    f"start_log_id={abnormal_start_log_id} temp_log_id={temp_log_id}"
                )

            elapsed = now - abnormal_start_ts
            if abnormal_event_sent:
                print(
                    "[DEBUG] Abnormal already reported. "
                    f"start_log_id={abnormal_start_log_id}"
                )
                continue
            if elapsed < EVENT_THRESHOLD_S:
                remaining = EVENT_THRESHOLD_S - elapsed
                print(
                    "[DEBUG] Abnormal ongoing; waiting before alert. "
                    f"remaining={remaining:.1f}s start_log_id={abnormal_start_log_id}"
                )
                continue

            if abnormal_start_log_id is None:
                print("[WARN] Temperature alert skipped (missing temp_log_id).")
                continue

            event_type = "TEMP_LOW" if t_avg_4 <= ABNORMAL_LOW else "TEMP_HIGH"
            alert_payload = {
                "event_type": event_type,
                "start_log_id": abnormal_start_log_id,
            }
            try:
                api.post_temperature_alert_device(alert_payload)
                abnormal_event_sent = True
                print(f"[OK] Temperature alert posted: {alert_payload}")
            except Exception as exc:
                print(f"[WARN] Temperature alert post failed: {exc}")


if __name__ == "__main__":
    try:
        run()
    except KeyboardInterrupt:
        print("\n[EXIT]")
