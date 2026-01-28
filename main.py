from fastapi import FastAPI, UploadFile, File
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from dotenv import load_dotenv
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
TTS_VOICE = "ko-KR-SunHiNeural"

client = OpenAI(api_key=os.environ["GMS_KEY"], base_url=os.environ["GMS_OPENAI_BASE_URL"])


@app.post("/process-audio")
async def process_audio(file: UploadFile = File(...)):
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