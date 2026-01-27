import cv2
import zxingcpp
from parser.qr_parser import DrugIdentifier
import os
from dotenv import load_dotenv

# FFMPEG 백엔드를 명시적으로 사용
cap = cv2.VideoCapture(1)

# RTSP 환경에서는 set을 통한 해상도 강제 설정이 실패하거나 에러를 유발할 수 있으니
# 서버(MediaMTX)가 보내주는 설정을 그대로 활용

if not cap.isOpened():
    print(f"Error: Could not open video stream")
else:
    print("Successfully opened Camera stream.")

while True:
    ret, frame = cap.read()

    if not ret:
        print("Empty frame or stream ended.")
        break

    # GS1 데이터매트릭스 판독 (zxing-cpp)
    results = zxingcpp.read_barcodes(frame)

    for result in results:
        try:
            data = DrugIdentifier.from_string(result.text)
            print(data)

            # (선택사항) 인식된 바코드 위치에 박스 그리기
            pos = result.position
            points = [(int(p.x), int(p.y)) for p in [pos.top_left, pos.top_right, pos.bottom_right, pos.bottom_left]]
            for i in range(4):
                cv2.line(frame, points[i], points[(i + 1) % 4], (0, 255, 0), 2)
        except:
            pass

    # 화면 확인이 필요한 경우 (SSH 환경이라면 주석 처리)
    cv2.imshow("GS1 Reader", frame)
    if cv2.waitKey(1) & 0xFF == 27: break

cap.release()
cv2.destroyAllWindows()