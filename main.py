from fastapi import FastAPI, UploadFile, File
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from dotenv import load_dotenv
import edge_tts
import os
import io
import httpx
import asyncio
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
n8n_url = os.environ["N8N_WEBHOOK_URL"]

async def call_agent_workflow(stt_text: str):
    payload = {
        "user_msg": stt_text,
    }

    async with httpx.AsyncClient() as client:
        try:
            # 타임아웃 20초 (LLM 답변 시간이 걸릴 수 있음)
            response = await client.post(n8n_url, json=payload, timeout=20.0)
            response.raise_for_status()  # 에러 발생 시 예외 처리

            result = response.json()
            print(result)
            return result.get("agent_msg")  # n8n에서 설정한 키값

        except httpx.HTTPStatusError as e:
            print(f"Error response {e.response.status_code} while requesting {e.request.url!r}.")
        except Exception as e:
            print(f"An error occurred: {e}")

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

    # 2. n8n 워크플로우 실행
    try:
        ai_text_response = await call_agent_workflow(user_text)
    except Exception as e:
        ai_text_response = "요청하신 정보를 확인하는 과정에서 오류가 발생했습니다."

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