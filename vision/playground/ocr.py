from paddleocr import PaddleOCR
import os, glob


qr_image_dir = '../datasets/qr_images'
paths = glob.glob(os.path.join(qr_image_dir, '*.jpg'))
print (paths)


ocr = PaddleOCR(
    use_doc_orientation_classify=False,
    use_doc_unwarping=False,
    use_textline_orientation=False)

for path in paths:
    result = ocr.predict(input=path)

    for res in result:
        res.print()
        res.save_to_img("./output")
        res.save_to_json("./output")