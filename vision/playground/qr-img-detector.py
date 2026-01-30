import cv2
import zxingcpp
from vision.utils.qr_parser import DrugIdentifier
import os


# 이미지 로드 (OpenCV 사용)
dataset_dir = '../datasets/New_Sample/source/TS1/result/medicine/images'
img = cv2.imread(os.path.join(dataset_dir, 'medicine_00001.jpg'))

# zxing-cpp로 디코딩
results = zxingcpp.read_barcodes(img)

for result in results:
    try:
        data = DrugIdentifier.from_string(result.text)
        print(data)
    except:
        print("not invalid data format")