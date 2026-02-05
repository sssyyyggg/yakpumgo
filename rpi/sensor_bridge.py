import serial
import json


class SensorBridge:
    def __init__(self, port: str, baud: int, timeout: float = 1.0) -> None:
        self.port = port
        self.baud = baud
        self.timeout = timeout
        self.ser = serial.Serial(port, baud, timeout=timeout)

    def write_line(self, line: str) -> None:
        data = (line.rstrip("\n") + "\n").encode("utf-8")
        self.ser.write(data)
        self.ser.flush()

    def send_unlock(self) -> None:
        self.send_unlock_all()

    def send_unlock_all(self) -> None:
        self.write_line("UNLOCK")

    def send_lock(self) -> None:
        self.send_lock_all()

    def send_lock_all(self) -> None:
        self.write_line("LOCK")

    def send_unlock_servo0(self) -> None:
        self.write_line("UNLOCK0")

    def send_unlock_servo1(self) -> None:
        self.write_line("UNLOCK1")

    def read_line(self) -> str | None:
        line = self.ser.readline()
        if not line:
            return None
        try:
            return line.decode("utf-8", errors="replace").strip()
        except Exception:
            return None

    def read_message(self) -> dict | None:
        s = self.read_line()
        if not s:
            return None
        try:
            return json.loads(s)
        except json.JSONDecodeError:
            return None

    def iter_messages(self):
        while True:
            obj = self.read_message()
            if obj is None:
                continue
            yield obj


def main() -> None:
    bridge = SensorBridge("/dev/ttyAMA0", 9600)
    print(f"[OK] Listening on {bridge.port} @ {bridge.baud} bps")
    for obj in bridge.iter_messages():
        print(obj)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n[EXIT]")
