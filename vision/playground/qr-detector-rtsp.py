import cv2
import zxingcpp
from vision.utils.qr_parser import DrugIdentifier
import os
from dotenv import load_dotenv

load_dotenv()
RTSP_URL = os.environ["CAM_SERVER_URL"]     # RTSP 주소 (MediaMTX 서버 주소)

# FFMPEG 백엔드를 명시적으로 사용
cap = cv2.VideoCapture(RTSP_URL, cv2.CAP_FFMPEG)

# RTSP 환경에서는 set을 통한 해상도 강제 설정이 실패하거나 에러를 유발할 수 있으니
# 서버(MediaMTX)가 보내주는 설정을 그대로 활용

if not cap.isOpened():
    print(f"Error: Could not open video stream from {RTSP_URL}")
else:
    print("Successfully opened RTSP stream.")

while True:
    ret, frame = cap.read()

    if not ret:
        print("Empty frame or stream ended.")
        break

    # GS1 데이터매트릭스 판독 (zxing-cpp)
    results = zxingcpp.read_barcodes(frame)

    for result in results:
        # print(f"Detected: {result.format}")
        # print(f"Content: {result.text}")

        try:
            data = DrugIdentifier.from_string(result.text)
            print(data)
        except:
            print("not invalid data format")

    # 화면 확인이 필요한 경우 (SSH 환경이라면 주석 처리)
    cv2.imshow("GS1 Reader", frame)
    if cv2.waitKey(1) & 0xFF == 27: break

cap.release()
cv2.destroyAllWindows()