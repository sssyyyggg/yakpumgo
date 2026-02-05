import json
import os
import queue
import threading
import time
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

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
DEFAULT_TEMP_RECOVERY_S = 0.0
UNLOCK_COOLDOWN_S = 2.0
LED_BCM_PIN = 18
LED_ACTIVE_HIGH = True
LED_GPIO_READY = False
LED_BACKEND = "none"
LED_GZ = None
UNTAG_HTTP_HOST = os.getenv("UNTAG_HTTP_HOST", "0.0.0.0")
UNTAG_HTTP_PORT = int(os.getenv("UNTAG_HTTP_PORT", "8091"))
UNTAG_HTTP_PATH = "/user/untag"
UNTAG_CORS_ORIGIN = os.getenv("UNTAG_CORS_ORIGIN", "*")
RFID_USER_IDS = {
    "60E04A1A": "1",
    "9DB8D22D": "2",
    "00029A7C": "3",
    "62F6162B": "4",
}

POLICY_LOCK = threading.Lock()
SERIAL_SEND_LOCK = threading.Lock()
POLICY_STATE = {
    "policy_id": None,
    "created_at": None,
    "is_active": True,
    "temp_min": ABNORMAL_LOW,
    "temp_max": ABNORMAL_HIGH,
    "temp_wait_s": EVENT_THRESHOLD_S,
    "temp_recovery_s": DEFAULT_TEMP_RECOVERY_S,
    "last_fetched_at": None,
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
    role = _normalize_role(info.get("role"))
    if role in ("UNAUTHORIZED", "LOOKUP_FAILED"):
        return False
    return role in ("NURSE", "HEAD_NURSE")


def _normalize_role(role) -> str | None:
    if role is None:
        return None
    if isinstance(role, str):
        return role.strip().upper()
    return None


def _unlock_mode_for_role(role: str | None) -> str | None:
    role = _normalize_role(role)
    if role == "HEAD_NURSE":
        return "all"
    if role == "NURSE":
        return "servo1"
    return None


def _timestamp_utc() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def _send_unlock(bridge: SensorBridge, mode: str) -> None:
    with SERIAL_SEND_LOCK:
        if mode == "all":
            bridge.send_unlock_all()
        elif mode == "servo1":
            bridge.send_unlock_servo1()
        elif mode == "servo0":
            bridge.send_unlock_servo0()


def _send_lock_all(bridge: SensorBridge) -> None:
    with SERIAL_SEND_LOCK:
        bridge.send_lock_all()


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


def _coerce_number(value) -> float | None:
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    if isinstance(value, str):
        try:
            return float(value.strip())
        except ValueError:
            return None
    return None


def _get_policy_snapshot() -> dict:
    with POLICY_LOCK:
        return dict(POLICY_STATE)


def _apply_policy(payload: dict) -> bool:
    if not isinstance(payload, dict):
        return False

    policy_id = payload.get("policyId")
    created_at = payload.get("createdAt")
    is_active = _coerce_bool(payload.get("isActive"))
    temp_min = _coerce_number(payload.get("tempMin"))
    temp_max = _coerce_number(payload.get("tempMax"))
    temp_wait_s = _coerce_number(payload.get("tempWaitingSeconds"))
    temp_recovery_s = _coerce_number(payload.get("tempRecoverySeconds"))

    if temp_min is not None and temp_max is not None and temp_min >= temp_max:
        print(
            "[WARN] Policy ignored (tempMin >= tempMax): "
            f"tempMin={temp_min} tempMax={temp_max}"
        )
        temp_min = None
        temp_max = None

    changed = False
    now = time.time()
    with POLICY_LOCK:
        if policy_id is not None and POLICY_STATE.get("policy_id") != policy_id:
            POLICY_STATE["policy_id"] = policy_id
            changed = True
        if created_at is not None and POLICY_STATE.get("created_at") != created_at:
            POLICY_STATE["created_at"] = created_at
            changed = True
        if is_active is not None and POLICY_STATE.get("is_active") != is_active:
            POLICY_STATE["is_active"] = is_active
            changed = True
        if temp_min is not None and POLICY_STATE.get("temp_min") != temp_min:
            POLICY_STATE["temp_min"] = temp_min
            changed = True
        if temp_max is not None and POLICY_STATE.get("temp_max") != temp_max:
            POLICY_STATE["temp_max"] = temp_max
            changed = True
        if temp_wait_s is not None:
            temp_wait_s = max(0.0, temp_wait_s)
            if POLICY_STATE.get("temp_wait_s") != temp_wait_s:
                POLICY_STATE["temp_wait_s"] = temp_wait_s
                changed = True
        if temp_recovery_s is not None:
            temp_recovery_s = max(0.0, temp_recovery_s)
            if POLICY_STATE.get("temp_recovery_s") != temp_recovery_s:
                POLICY_STATE["temp_recovery_s"] = temp_recovery_s
                changed = True
        POLICY_STATE["last_fetched_at"] = now
    return changed


def _start_policy_poll_worker(api: BackendApiClient, interval_s: float = 60.0) -> None:
    def worker() -> None:
        while True:
            try:
                payload = api.get_admin_policies_latest()
                if not payload:
                    print("[WARN] Policy poll returned empty response.")
                else:
                    changed = _apply_policy(payload)
                    if changed:
                        snapshot = _get_policy_snapshot()
                        print(
                            "[OK] Policy updated: "
                            f"id={snapshot.get('policy_id')} "
                            f"active={snapshot.get('is_active')} "
                            f"tempMin={snapshot.get('temp_min')} "
                            f"tempMax={snapshot.get('temp_max')} "
                            f"wait_s={snapshot.get('temp_wait_s')} "
                            f"recovery_s={snapshot.get('temp_recovery_s')}"
                        )
            except Exception as exc:
                print(f"[WARN] Policy poll failed: {exc}")
            time.sleep(interval_s)

    t = threading.Thread(target=worker, daemon=True)
    t.start()


def _start_untag_http_server(bridge: SensorBridge) -> None:
    class UntagHandler(BaseHTTPRequestHandler):
        server_version = "UntagBridge/1.0"

        def log_message(self, format: str, *args) -> None:  # noqa: A003
            return

        def _set_cors_headers(self) -> None:
            self.send_header("Access-Control-Allow-Origin", UNTAG_CORS_ORIGIN)
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")

        def _write_json(self, status: int, payload: dict) -> None:
            body = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self._set_cors_headers()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def do_OPTIONS(self) -> None:  # noqa: N802
            self.send_response(204)
            self._set_cors_headers()
            self.end_headers()

        def do_POST(self) -> None:  # noqa: N802
            if self.path.rstrip("/") != UNTAG_HTTP_PATH:
                self._write_json(404, {"ok": False, "error": "not_found"})
                return

            length = int(self.headers.get("Content-Length", "0"))
            client = self.client_address[0] if self.client_address else "unknown"
            print(
                "[DEBUG] Untag request received: "
                f"ts={_timestamp_utc()} client={client} path={self.path} len={length}"
            )
            raw = self.rfile.read(length) if length > 0 else b""
            if not raw:
                print("[WARN] Untag request missing body.")
                self._write_json(400, {"ok": False, "error": "missing_body"})
                return
            try:
                payload = json.loads(raw.decode("utf-8", errors="replace"))
            except json.JSONDecodeError:
                print("[WARN] Untag request invalid JSON.")
                self._write_json(400, {"ok": False, "error": "invalid_json"})
                return
            print(f"[DEBUG] Untag payload: {payload}")

            user_id = payload.get("user_id")
            if user_id is None:
                user_id = payload.get("userId")
            if user_id is None:
                print("[WARN] Untag request missing user_id.")
                self._write_json(400, {"ok": False, "error": "missing_user_id"})
                return

            try:
                _send_lock_all(bridge)
                print(f"[OK] Untag lock requested: user_id={user_id}")
                self._write_json(200, {"ok": True})
            except Exception as exc:
                print(f"[WARN] Untag lock failed: user_id={user_id} err={exc}")
                self._write_json(500, {"ok": False, "error": str(exc)})

    try:
        httpd = ThreadingHTTPServer((UNTAG_HTTP_HOST, UNTAG_HTTP_PORT), UntagHandler)
    except OSError as exc:
        print(f"[WARN] Untag HTTP server failed to start: {exc}")
        return

    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    print(
        "[OK] Untag HTTP server listening on "
        f"http://{UNTAG_HTTP_HOST}:{UNTAG_HTTP_PORT}{UNTAG_HTTP_PATH}"
    )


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
    _start_policy_poll_worker(api, interval_s=60.0)
    _start_untag_http_server(bridge)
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
    normal_start_ts: float | None = None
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
                unlock_mode = _unlock_mode_for_role(role)
                if unlock_mode:
                    now = time.time()
                    if uid != last_unlock_uid or (now - last_unlock_ts) >= UNLOCK_COOLDOWN_S:
                        try:
                            if unlock_mode == "all":
                                _send_unlock(bridge, "all")
                            elif unlock_mode == "servo1":
                                _send_unlock(bridge, "servo1")
                            last_unlock_uid = uid
                            last_unlock_ts = now
                            print(f"[OK] Door unlock requested: uid={uid} mode={unlock_mode}")
                        except Exception as exc:
                            print(
                                f"[WARN] Door unlock failed: uid={uid} mode={unlock_mode} err={exc}"
                            )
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
                unlock_mode = _unlock_mode_for_role(info.get("role") if info else None)
                if unlock_mode:
                    now = time.time()
                    if uid != last_unlock_uid or (now - last_unlock_ts) >= UNLOCK_COOLDOWN_S:
                        try:
                            if unlock_mode == "all":
                                _send_unlock(bridge, "all")
                            elif unlock_mode == "servo1":
                                _send_unlock(bridge, "servo1")
                            last_unlock_uid = uid
                            last_unlock_ts = now
                            print(
                                f"[OK] Door unlock requested (telemetry): uid={uid} mode={unlock_mode}"
                            )
                        except Exception as exc:
                            print(
                                f"[WARN] Door unlock failed (telemetry): uid={uid} "
                                f"mode={unlock_mode} err={exc}"
                            )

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

            policy = _get_policy_snapshot()
            temp_min = policy.get("temp_min", ABNORMAL_LOW)
            temp_max = policy.get("temp_max", ABNORMAL_HIGH)
            temp_wait_s = policy.get("temp_wait_s", EVENT_THRESHOLD_S)
            policy_active = policy.get("is_active", True)
            print(
                "[DEBUG] Temperature policy thresholds: "
                f"active={policy_active} min={temp_min} max={temp_max}"
            )

            payload = {
                "temperature": t_avg_4,
                "recorded_at": _timestamp_utc(),
                "is_abnormal": False
                if not policy_active
                else (t_avg_4 <= temp_min or t_avg_4 >= temp_max),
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
            now = time.time()
            if not is_abnormal:
                temp_recovery_s = 0.0 if not policy_active else policy.get(
                    "temp_recovery_s",
                    DEFAULT_TEMP_RECOVERY_S,
                )
                if abnormal_start_ts is not None and temp_recovery_s > 0.0:
                    if normal_start_ts is None:
                        normal_start_ts = now
                        print(
                            "[INFO] Temperature normal; starting recovery timer. "
                            f"recovery_s={temp_recovery_s:.1f}"
                        )
                        continue
                    elapsed_normal = now - normal_start_ts
                    if elapsed_normal < temp_recovery_s:
                        remaining = temp_recovery_s - elapsed_normal
                        print(
                            "[DEBUG] Temperature normal; waiting recovery window. "
                            f"remaining={remaining:.1f}s"
                        )
                        continue
                if abnormal_start_ts is not None:
                    print(
                        "[INFO] Temperature back to normal. "
                        f"Clearing abnormal tracking (start_log_id={abnormal_start_log_id})."
                    )
                abnormal_start_ts = None
                abnormal_start_log_id = None
                abnormal_event_sent = False
                normal_start_ts = None
                continue

            normal_start_ts = None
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
            if elapsed < temp_wait_s:
                remaining = temp_wait_s - elapsed
                print(
                    "[DEBUG] Abnormal ongoing; waiting before alert. "
                    f"remaining={remaining:.1f}s start_log_id={abnormal_start_log_id}"
                )
                continue

            if abnormal_start_log_id is None:
                print("[WARN] Temperature alert skipped (missing temp_log_id).")
                continue

            event_type = "TEMP_LOW" if t_avg_4 <= temp_min else "TEMP_HIGH"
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
