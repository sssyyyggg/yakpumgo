import time
import asyncio
import whisper
import os, glob

# === 설정 ===
USE_GPU = True     # faster_whisper GPU로 돌리려면 CUDA 12 이상 필요
INPUT_DIR = "../data/sample_questions"
# 'base', 'small', 'medium', 'large-v1', 'large-v2', 'large-v3', 'large', 'large-v3-turbo', 'turbo'
STT_MODEL_SIZE = 'base'
stt_results = []
stt_times = []


# STT 모델 로딩
print(f"🔄 설정: STT Model={STT_MODEL_SIZE}")
print("-" * 30)
print("⏳ STT 모델 로딩 중...")
start_load = time.time()

device = "cuda" if USE_GPU else "cpu"
dtype = "float16" if USE_GPU else "int8"
model = whisper.load_model(STT_MODEL_SIZE, device=device)

end_load = time.time()
print(f"✅ 모델 로딩 완료 ({end_load - start_load:.2f}초)")

async def main(fpath: str):

    # STT 변환 (Speech to Text)
    print(f"🎧 STT 변환 시작: {fpath}")
    start_stt = time.time()

    # openai-whisper는 dict 반환
    result = model.transcribe(
        fpath,
        language="ko",
        fp16=USE_GPU,  # Jetson CUDA 안정 옵션
        verbose=False
    )

    full_text = result["text"].strip()

    end_stt = time.time()
    print(f"📝 [STT 결과]: {full_text}")
    print(f"⏱️ STT 소요 시간: {end_stt - start_stt:.2f}초")
    stt_results.append(full_text.strip())
    stt_times.append(round(end_stt - start_stt, 2))
    if not full_text.strip():
        print("❌ 음성이 인식되지 않아 종료합니다.")
        return

if __name__ == "__main__":
    paths = glob.glob(os.path.join(INPUT_DIR, "q*.wav"))
    for p in paths:
        asyncio.run(main(p))

    print(*stt_results, sep="\n")
    print(*stt_times, sep="\n")