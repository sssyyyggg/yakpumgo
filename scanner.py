from typing import Set
import cv2
import zxingcpp
from parser.qr_parser import DrugIdentifier

class ScannerLogic:
    def __init__(self):
        self.active_scan = False  # 프론트에서 제어하는 플래그
        self.seen_codes: Set[str] = set()

    def start_scan(self):
        self.active_scan = True
        self.seen_codes.clear()

    def stop_scan(self):
        self.active_scan = False

    def process(self, frame):
        # gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY) # 흑백 변환 필요 시
        decoded_objects = zxingcpp.read_barcodes(frame)

        results = []
        for obj in decoded_objects:

            try:
                data = DrugIdentifier.from_string(obj.text)
                results.append(data)
                print(data)
            except:
                pass

        return results