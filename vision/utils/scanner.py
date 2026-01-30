from typing import Set
import zxingcpp
from utils.qr_parser import is_valid


class ScannerLogic:
    def __init__(self):
        self.active_scan = False  # 프론트에서 제어하는 플래그
        self.seen_codes: Set[str] = set()

    def start_scan(self):
        self.active_scan = True
        self.seen_codes.clear()

    def stop_scan(self):
        self.active_scan = False

    def forget_scan(self, code):
        if code in self.seen_codes:
            self.seen_codes.remove(code)

    def process(self, frame):
        # gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY) # 흑백 변환 필요 시
        decoded_objects = zxingcpp.read_barcodes(frame)

        results = []
        for obj in decoded_objects:
            if is_valid(obj.text) and obj.text not in self.seen_codes:
                self.seen_codes.add(obj.text)
                results.append(obj.text)

        return results