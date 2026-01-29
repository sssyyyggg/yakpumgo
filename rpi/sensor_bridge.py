import json
import queue
import serial
import threading
import time

from backend_api import BackendApiClient

PORT = "/dev/ttyAMA0"   # 당신 환경에서 검증된 포트
BAUD = 9600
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
        data = api.get_user(user_id)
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

def main():
    ser = serial.Serial(PORT, BAUD, timeout=1)
    print(f"[OK] Listening on {PORT} @ {BAUD} bps")
    api = BackendApiClient()
    user_cache: dict = {}
    inflight: set = set()
    cache_lock = threading.Lock()
    work_q: "queue.Queue[str]" = queue.Queue()
    _start_lookup_worker(api, work_q, user_cache, inflight, cache_lock)

    while True:
        line = ser.readline()
        if not line:
            continue

        try:
            s = line.decode("utf-8", errors="replace").strip()
        except Exception:
            continue

        if not s:
            continue

        # 원문 출력(디버깅용)
        # print("RAW:", s)

        # JSON 파싱해서 보기 좋게 출력
        try:
            obj = json.loads(s)
        except json.JSONDecodeError:
            print("[WARN] Non-JSON:", s)
            continue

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

            # DHT 평균(유효값만)
            temps = [x.get("t") for x in dht if isinstance(x.get("t"), (int, float))]
            hums  = [x.get("h") for x in dht if isinstance(x.get("h"), (int, float))]
            t_avg = sum(temps)/len(temps) if temps else None
            h_avg = sum(hums)/len(hums) if hums else None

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

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n[EXIT]")
