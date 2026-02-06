import cv2
import zxingcpp
from vision.utils.qr_parser import DrugIdentifier
import os
import numpy as np  # 좌표 처리를 위해 필요할 수 있음


# ----------------------------------------------------------------------


# 1. 경로 및 이미지 로드 설정을 변수화 (관리 용이성)
dataset_dir = '../datasets/New_Sample/source/TS1/result/medicine/images'
image_filename = 'medicine_00006.jpg'
image_path = os.path.join(dataset_dir, image_filename)

# 경로 확인 (디버깅용)
if not os.path.exists(image_path):
    print(f"Error: Image not found at {image_path}")
    # 테스트를 위해 빈 이미지 생성 (실제 사용시 이 부분 제거하고 경로를 올바르게 수정하세요)
    img = np.zeros((500, 500, 3), np.uint8)
    cv2.putText(img, "No Image Found", (50, 250), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
else:
    img = cv2.imread(image_path)

# 2. 원본 이미지 복사 (원본 유지를 위해 복사본에 그리기)
output_img = img.copy()

# 3. zxing-cpp로 디코딩
results = zxingcpp.read_barcodes(img)

if not results:
    print("바코드를 찾을 수 없습니다.")

for result in results:
    # --- 좌표 추출 ---
    # result.position은 float형태의 점들을 반환하므로 int로 변환 필요
    # 여기서는 간단하게 top_left와 bottom_right를 사용하여 직사각형 좌표를 만듭니다.
    # (만약 바코드가 많이 회전되어 있다면 4개 점을 모두 사용하는 cv2.polylines가 더 좋습니다)
    x1 = int(result.position.top_left.x)
    y1 = int(result.position.top_left.y)
    x2 = int(result.position.bottom_right.x)
    y2 = int(result.position.bottom_right.y)

    # 좌표가 이미지 범위를 벗어나지 않도록 클리핑 (선택 사항, 안전장치)
    h, w, _ = output_img.shape
    x1, y1 = max(0, x1), max(0, y1)
    x2, y2 = min(w, x2), min(h, y2)

    try:

        # 데이터 파싱 시도
        data = DrugIdentifier.from_string(result.text)
        print(f"Valid: {data}")
        print(f"Raw Code: {result.text}")
        # 성공 시: 초록색 박스 및 텍스트 준비
        box_color = (0, 200, 0)  # BGR: Green
        text_content = str(result.text)  # 또는 간단하게 result.text 표시

    except:
        print(f"Invalid format: {result.text}")

        # 실패 시: 빨간색 박스 및 텍스트 준비
        box_color = (0, 0, 255)  # BGR: Red
        text_content = "Invalid Format"

    # --- 박스 그리기 ---
    # (이미지, 시작점, 끝점, 색상, 두께)
    cv2.rectangle(output_img, (x1, y1), (x2, y2), box_color, 2)

    # --- 텍스트 쓰기 ---
    # 텍스트 위치 계산 (박스 바로 위)
    text_x = x1
    text_y = max(y1 - 10, 20)  # 이미지를 벗어나지 않게 최소 y값 보정

    # (이미지, 텍스트, 위치, 폰트, 스케일, 색상, 두께)
    cv2.putText(output_img, text_content, (text_x, text_y),
                cv2.FONT_HERSHEY_SIMPLEX, 0.9, box_color, 2)

# 4. 결과 이미지 저장
# 원본 파일명 앞에 'result_'를 붙여서 저장
save_filename = f"result_{image_filename}"
save_path = os.path.join(dataset_dir, save_filename)

# 만약 이미지가 제대로 로드되지 않았을 경우 저장을 막기 위한 체크
if img is not None and img.size > 0:
    cv2.imwrite(save_path, output_img)
    print(f"\n결과 이미지가 저장되었습니다: {save_path}")
    # 1. 창의 이름을 정의하고 조절 가능하게 설정
    cv2.namedWindow('Result', cv2.WINDOW_NORMAL)

    # 2. 원하는 크기로 변경 (가로, 세로)
    cv2.resizeWindow('Result', 400, 200)

    # (선택사항) 결과 이미지 화면에 바로 띄우기
    cv2.imshow("Result", output_img)
    cv2.waitKey(0)
    cv2.destroyAllWindows()
else:
    print("저장할 이미지가 없습니다.")