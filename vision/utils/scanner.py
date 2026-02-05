from typing import Set
import zxingcpp
from utils.qr_parser import is_valid
from utils.img_proc import apply_clahe_color, adjust_gamma, to_grayscale, binarize_adaptive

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

    def preprocess(self, frame):
        frame = apply_clahe_color(frame, clip_limit=1.9, tile_size=(6, 6))
        frame = adjust_gamma(frame, gamma=0.5)
        frame = to_grayscale(frame)
        frame = binarize_adaptive(frame, block_size=17, c=5)
        return frame

    def process(self, frame):
        frame = self.preprocess(frame)
        decoded_objects = zxingcpp.read_barcodes(frame)

        results = []
        for obj in decoded_objects:
            if is_valid(obj.text) and obj.text not in self.seen_codes:
                self.seen_codes.add(obj.text)
                results.append(obj.text)

        return results