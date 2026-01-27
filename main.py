from fastapi import FastAPI, UploadFile, File
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from dotenv import load_dotenv
from faster_whisper import WhisperModel
import edge_tts
import os
import io
import time


load_dotenv()
app = FastAPI()

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 모든 곳에서 접속 허용 (보안상 개발 때만 사용)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 설정 영역
USE_GPU = False
MODEL_ID = "small"
TTS_VOICE = "ko-KR-SunHiNeural"

device = "cuda" if USE_GPU else "cpu"
dtype = "float16" if USE_GPU else "int8"

print(f"⏳ 로컬 STT 모델({MODEL_ID}) 로딩 중... (약간 시간 걸림)")
stt_model = WhisperModel(MODEL_ID, device=device, compute_type=dtype)
print("✅ 모델 로딩 완료!")

client = OpenAI(api_key=os.environ["GMS_KEY"], base_url=os.environ["GMS_OPENAI_BASE_URL"])


@app.post("/process-audio-on-cloud")
async def process_audio_on_cloud(file: UploadFile = File(...)):
    start_total = time.time()

    # 1. [STT] 오디오 -> 텍스트
    audio_bytes = await file.read()     # 바이너리 읽기
    audio_file = (file.filename or "audio.wav", audio_bytes, "audio/wav")   # OpenAI 라이브러리는 파일명(name) 속성 필요

    print("👂 STT 요청 중...")
    stt_start = time.time()
    transcript = client.audio.transcriptions.create(
        model="whisper-1",
        file=audio_file,
        language="ko"  # 한국어 강제 지정
    )
    user_text = transcript.text
    stt_end = time.time()
    print(f"✅ STT 완료: '{user_text}' ({stt_end - stt_start:.2f}초)")

    # 2. 여기서 n8n으로 text 보내고 응답 받는 로직 추가 필요
    # 임시로 AI 응답을 하드코딩
    ai_text_response = f"당신은 '{user_text}'라고 말했군요. 제가 도와드릴게요."

    # 3. [TTS] 텍스트 -> 오디오
    print("🗣️ TTS 변환 중...")
    tts_start = time.time()

    response = client.audio.speech.create(
        model="gpt-4o-mini-tts",
        voice="nova",  # 목소리 타입: alloy, echo, fable, onyx, nova, shimmer
        input=ai_text_response
    )

    # OpenAI TTS는 스트림(iter_bytes)을 지원
    def audio_generator():
        for chunk in response.iter_bytes(chunk_size=4096):
            yield chunk

    tts_end = time.time()  # 요청 시작 후 첫 바이트 준비까지의 시간

    print(f"✅ TTS 준비 완료 ({tts_end - tts_start:.2f}초)")
    print(f"⏱️ 총 소요 시간(응답 시작까지): {tts_end - start_total:.2f}초")

    return StreamingResponse(audio_generator(), media_type="audio/mpeg")


@app.post("/process-audio-on-local")
async def process_audio_on_local(file: UploadFile = File(...)):
    start_total = time.time()

    # 1. [STT] 오디오 -> 텍스트
    print("👂 STT 변환 중 (Local)...")
    stt_start = time.time()
    audio_bytes = await file.read()
    audio_stream = io.BytesIO(audio_bytes)      # 메모리 상의 파일(BytesIO)로 변환하여 모델에 입력

    # [🔍 디버깅용 코드 추가] --------------------------------
    # 서버가 받은 파일을 'debug_input.webm'으로 저장합니다.
    # (브라우저 녹음은 보통 wav라고 우겨도 실제론 webm인 경우가 많습니다)
    debug_filename = f"debug_rec_{int(time.time())}.webm"
    with open(debug_filename, "wb") as f:
        f.write(audio_bytes)
    print(f"🕵️ [디버깅] 수신된 오디오 저장됨: {debug_filename}")
    print(f"📏 파일 크기: {len(audio_bytes)} bytes")
    # -----------------------------------------------------



    # Transcribe
    # beam_size=1로 하면 정확도는 살짝 떨어지지만 속도는 더 빨라짐 (기본값 5)
    segments, info = stt_model.transcribe(audio_stream, language="ko", beam_size=5)

    # 제너레이터를 리스트로 풀면서 텍스트 합치기
    user_text = "".join([segment.text for segment in segments])

    stt_end = time.time()
    print(f"✅ STT 완료: '{user_text}' ({stt_end - stt_start:.2f}초)")

    # 2. 여기서 n8n으로 text 보내고 응답 받는 로직 추가 필요
    # 임시로 AI 응답을 하드코딩
    ai_text_response = f"당신은 '{user_text}'라고 말했군요. 제가 도와드릴게요."

    # 3. [TTS] 텍스트 -> 오디오
    print("🗣️ TTS 스트리밍 준비 중 (Edge)...")
    tts_start = time.time()

    communicate = edge_tts.Communicate(ai_text_response, TTS_VOICE)

    # 비동기 제너레이터: 오디오 청크가 생성되는 즉시 반환
    async def audio_generator():
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                yield chunk["data"]

    tts_end = time.time()
    print(f"✅ TTS 준비 완료 ({tts_end - tts_start:.2f}초)")
    print(f"⏱️ 총 처리 시간: {tts_end - start_total:.2f}초")

    # 스트리밍 응답 반환
    return StreamingResponse(audio_generator(), media_type="audio/mpeg")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)