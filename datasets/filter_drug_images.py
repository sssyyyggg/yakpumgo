import cv2
import zxingcpp
from parser.qr_parser import DrugIdentifier
import os, glob
from pathlib import Path
import shutil


dataset_dir = './New_Sample/source/TS1/result/medicine/images'
qr_image_dir = './qr_images'

if not os.path.exists(qr_image_dir):
    os.mkdir(qr_image_dir)

paths = glob.glob(os.path.join(dataset_dir, '*.jpg'))
qr_images = []

for path in paths:
    img = cv2.imread(path)
    results = zxingcpp.read_barcodes(img)

    for result in results:
        try:
            data = DrugIdentifier.from_string(result.text)
            # if data.ID:
            #     print(path)
            src = Path(path)
            dst = Path(os.path.join(qr_image_dir, os.path.basename(path)))
            shutil.copy2(src, dst)
            print(f"copyed {src} to {dst}")
            break

        except:
            # 약품 식별자 형식 아닌 거
            print("! not invalid data format", path)
