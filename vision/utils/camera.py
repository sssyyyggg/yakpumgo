import cv2
import threading
import time

CAMERA_DEV = 0

class CameraStream:
    def __init__(self, debug_mode=False):
        self.cap = cv2.VideoCapture(CAMERA_DEV)
        # 카메라 해상도 설정 (속도 향상을 위해 적절히 조절)
        # self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        # self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

        self.current_frame = None
        self.is_running = False
        self.lock = threading.Lock()
        self.thread = None

        self.debug_mode = debug_mode

    def start(self):
        if self.is_running:
            return

        print("Camera Thread Started...")
        self.is_running = True
        self.thread = threading.Thread(target=self._update, daemon=True)
        self.thread.start()

    def _update(self):
        """
        이 스레드는 오직 '최신 프레임 캡처'만 담당
        인식 로직에 의해 블로킹되지 않으므로 항상 최신 실시간 영상을 유지
        """
        while self.is_running and self.cap.isOpened():
            ret, frame = self.cap.read()
            if ret:
                # Thread-Safe하게 프레임 교체 (가장 최신 1장만 유지)
                with self.lock:
                    self.current_frame = frame

                if self.debug_mode:
                    cv2.imshow("GS1 Reader", frame)
                    if cv2.waitKey(1) & 0xFF == ord('q'):
                        self.stop()
                        break
            else:
                time.sleep(0.1)  # 카메라 재연결 시도 등을 위한 대기

    def get_frame(self):
        """현재 가장 최신 프레임을 복사해서 반환"""
        with self.lock:
            if self.current_frame is None:
                return None
            return self.current_frame.copy()

    def stop(self):
        self.is_running = False
        if self.thread:
            self.thread.join()

        if self.cap.isOpened():
            self.cap.release()

        if self.debug_mode:
            cv2.destroyAllWindows()
        print("Camera Thread Stopped.")