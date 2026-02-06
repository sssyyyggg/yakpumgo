import cv2
import zxingcpp
from vision.utils.qr_parser import is_valid
from vision.utils.img_proc import *


def nothing(x):
    pass

cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)

if not cap.isOpened():
    print(f"Error: Could not open video stream")
else:
    print("Successfully opened Camera stream.")

# 1. 윈도우 생성 (트랙바를 부착하기 위해 미리 생성해야 함)
window_name = "GS1 Reader"
cv2.namedWindow(window_name)

# 2. 트랙바 생성
# Clip Limit: 0.1 ~ 10.0 (트랙바는 정수만 가능하므로 10을 곱해서 사용, 기본값 3.0 -> 30)
cv2.createTrackbar("Clip Limit", window_name, 58, 100, nothing)

# Tile Size: 1 ~ 32 (기본값 10)
cv2.createTrackbar("Tile Size", window_name, 15, 32, nothing)

# Gamma: 0.1 ~ 3.0 (100을 곱해서 사용, 기본값 0.5 -> 50)
cv2.createTrackbar("Gamma", window_name, 154, 300, nothing)

# Block Size: 3 ~ 255 (반드시 홀수여야 함, 로직에서 처리, 기본값 33)
cv2.createTrackbar("Block Size", window_name, 25, 255, nothing)

# C: 0 ~ 50 (기본값 19)
cv2.createTrackbar("C", window_name, 21, 100, nothing)

while True:
    ret, frame = cap.read()

    if not ret:
        print("Empty frame or stream ended.")
        break

    # 좌우 반전
    frame = cv2.flip(frame, 1)

    # 3. 트랙바 값 실시간 읽기 및 변환
    # Clip Limit (정수 -> 실수 변환)
    clip_limit_val = cv2.getTrackbarPos("Clip Limit", window_name) / 10.0
    if clip_limit_val <= 0: clip_limit_val = 0.1  # 0 방지

    # Tile Size
    tile_size_val = cv2.getTrackbarPos("Tile Size", window_name)
    if tile_size_val < 1: tile_size_val = 1  # 최소값 1 보장

    # Gamma (정수 -> 실수 변환)
    gamma_val = cv2.getTrackbarPos("Gamma", window_name) / 100.0
    if gamma_val <= 0: gamma_val = 0.01  # 0 방지

    # Block Size (반드시 홀수여야 함)
    block_size_val = cv2.getTrackbarPos("Block Size", window_name)
    if block_size_val % 2 == 0:  # 짝수라면 +1
        block_size_val += 1
    if block_size_val < 3:  # 최소값 3 보장
        block_size_val = 3

    # C 값
    c_val = cv2.getTrackbarPos("C", window_name)

    # GS1 데이터매트릭스 판독 (zxing-cpp)
    orig_frame = frame.copy()  # 원본 보존 (필요 시 사용)

    # 4. 읽어온 값을 함수에 적용
    # tile_size는 (10, 10) 형태의 튜플로 전달
    frame = apply_clahe_color(frame, clip_limit=clip_limit_val, tile_size=(tile_size_val, tile_size_val))
    frame = adjust_gamma(frame, gamma=gamma_val)
    frame = to_grayscale(frame)
    frame = binarize_adaptive(frame, block_size=block_size_val, c=c_val)

    results = zxingcpp.read_barcodes(frame)

    # 시각화를 위해 다시 BGR로 변환 (바코드는 이진화된 이미지에서 찾고, 그리기 위해 컬러 변환)
    frame_display = cv2.cvtColor(frame, cv2.COLOR_GRAY2BGR)

    for result in results:
        if is_valid(result.text):
            print(f"Detected barcode: {result.text}")

            # 인식된 바코드 위치에 박스 그리기
            pos = result.position
            points = [(int(p.x), int(p.y)) for p in [pos.top_left, pos.top_right, pos.bottom_right, pos.bottom_left]]
            for i in range(4):
                cv2.line(frame_display, points[i], points[(i + 1) % 4], (0, 255, 0), 2)

            # 텍스트 출력
            # cv2.putText(frame_display, result.text, points[0], cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)

    # 화면 확인 (모든 처리가 끝난 frame_display 출력)
    cv2.imshow(window_name, frame_display)

    # ESC 키를 누르면 종료
    if cv2.waitKey(1) & 0xFF == 27:
        break

cap.release()
cv2.destroyAllWindows()