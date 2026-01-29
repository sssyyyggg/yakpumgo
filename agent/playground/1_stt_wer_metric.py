from jiwer import wer, cer
import pandas as pd
from sentence_transformers import SentenceTransformer, util


CSV_FILE_PATH = "../data/faster_whisper_test_results.csv"
ORG_TXT_COL = "질문 내용(음성 원본)"
STT_TXT_COL = "STT 인식 결과"
WER_COL = "WER (Word Error Rate)"
CER_COL = "CER (Character Error Rate)"
SIM_COL = "Sentence Embedding Cosine Similarity"


df = pd.read_csv(CSV_FILE_PATH)
model = SentenceTransformer("snunlp/KR-SBERT-V40K-klueNLI-augSTS")


df[WER_COL] = df.apply(
    lambda row: wer(row[ORG_TXT_COL], row[STT_TXT_COL]),
    axis=1
)

df[CER_COL] = df.apply(
    lambda row: cer(row[ORG_TXT_COL], row[STT_TXT_COL]),
    axis=1
)

df[SIM_COL] = df.apply(
    lambda row: (util.cos_sim(
        model.encode(row[ORG_TXT_COL], convert_to_tensor=True),
        model.encode(row[STT_TXT_COL], convert_to_tensor=True)
    )).item(),
    axis=1
)


df.to_csv(CSV_FILE_PATH, index=False, encoding="utf-8-sig")