import json
import serial
import time

PORT = "/dev/ttyAMA0"   # 당신 환경에서 검증된 포트
BAUD = 9600
RFID_USERS = {
    "60E04A1A": "1",
    "9DB8D22D": "2",
    "00029A7C": "3",
    "62F6162B": "4",
}

def main():
    ser = serial.Serial(PORT, BAUD, timeout=1)
    print(f"[OK] Listening on {PORT} @ {BAUD} bps")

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
            user_label = RFID_USERS.get(uid)

            print("=== TELEMETRY ===")
            print(f"ms: {ms}")
            for i, x in enumerate(dht, start=1):
                print(f"  DHT{i}: T={x.get('t')}C  H={x.get('h')}%")
            print(f"  AVG : T={t_avg}C  H={h_avg}%")
            print(f"  REED: raw={reed.get('raw')} doorClosed={reed.get('doorClosed')}")
            if uid is None:
                print(f"  RFID: uid={uid}")
            elif user_label:
                print(f"  RFID: uid={uid} user={user_label}")
            else:
                print(f"  RFID: uid={uid} user=UNAUTHORIZED")
            print()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n[EXIT]")
