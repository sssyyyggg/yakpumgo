import queue
import threading
import time
from datetime import datetime, timedelta, timezone

from backend_api import BackendApiClient
from sensor_bridge import SensorBridge

PORT = "/dev/ttyAMA0"   # 당신 환경에서 검증된 포트
BAUD = 9600
ABNORMAL_LOW = 2.0 # 온도이상 최저기준
ABNORMAL_HIGH = 8.0 # 온도이상 최고기준
EVENT_THRESHOLD_S = 0.0 # 이벤트 전송 임계값(초)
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


def _timestamp_utc() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def _avg_first_four_temps(dht: list[dict]) -> float | None:
    temps = [x.get("t") for x in dht if isinstance(x.get("t"), (int, float))]
    if len(temps) < 4:
        return None
    temps = temps[:4]
    return sum(temps) / 4.0


def run() -> None:
    bridge = SensorBridge(PORT, BAUD, timeout=1.0)
    print(f"[OK] Listening on {PORT} @ {BAUD} bps")
    api = BackendApiClient()
    user_cache: dict = {}
    inflight: set = set()
    cache_lock = threading.Lock()
    work_q: "queue.Queue[str]" = queue.Queue()
    _start_lookup_worker(api, work_q, user_cache, inflight, cache_lock)

    abnormal_start_ts: float | None = None
    abnormal_start_log_id: int | None = None
    abnormal_event_sent = False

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

            print("=== TELEMETRY ===")
            print(f"ms: {ms}")
            for i, x in enumerate(dht, start=1):
                print(f"  DHT{i}: T={x.get('t')}C  H={x.get('h')}%")
            print(f"  AVG : T={t_avg}C  H={h_avg}%")
            print(f"  AVG4: T={t_avg_4}C")
            print(f"  REED: raw={reed.get('raw')} doorClosed={reed.get('doorClosed')}")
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

            elapsed = now - abnormal_start_ts
            if abnormal_event_sent or elapsed < EVENT_THRESHOLD_S:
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
