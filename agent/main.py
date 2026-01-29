from fastapi import FastAPI, UploadFile, File
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from dotenv import load_dotenv
import edge_tts
import os
import httpx
import time
import logging

# 로깅 설정 (에러 추적용)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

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

# --- 설정 영역 ---
TTS_VOICE = "ko-KR-SunHiNeural"
ERROR_MESSAGE_TEXT = "죄송합니다. 음성 처리 중 문제가 발생하여 내용을 전달해드리기 어렵습니다."

client = OpenAI(api_key=os.environ["GMS_KEY"], base_url=os.environ["GMS_OPENAI_BASE_URL"])
n8n_url = os.environ["N8N_WEBHOOK_URL"]

# --- TTS 스트리밍 제너레이터 ---
async def text_to_speech_stream(text: str):
    """실제 TTS 변환을 수행하는 내부 함수"""
    communicate = edge_tts.Communicate(text, TTS_VOICE)
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            yield chunk["data"]

async def safe_audio_generator(target_text: str):
    """
    TTS 도중 에러가 나면 즉시 오류 안내 음성으로 스위칭하는 제너레이터
    """
    try:
        # 원래 하려던 멘트 시도
        async for audio_chunk in text_to_speech_stream(target_text):
            yield audio_chunk

    except Exception as e:
        # TTS 생성 중 에러 발생 시 (AI 텍스트 이상 등)
        logger.error(f"⚠️ TTS 스트리밍 중단됨 (원인: {e}). 오류 안내 방송으로 전환합니다.")

        # 여기서 예외를 뱉지 않고, 침착하게 '오류 안내 음성'을 이어서 스트리밍합니다.
        try:
            async for error_chunk in text_to_speech_stream(ERROR_MESSAGE_TEXT):
                yield error_chunk
        except Exception as final_error:
            # 오류 안내조차 실패하면 정말 어쩔 수 없음 (로그만 남김)
            logger.critical(f"❌ 오류 안내 음성 생성조차 실패: {final_error}")

# --- 예외 처리 적용된 STT 로직 ---
async def run_stt(file: UploadFile) -> str:
    """OpenAI STT 실행"""
    logger.info("👂 STT 요청 시작")
    audio_bytes = await file.read()

    filename = file.filename if file.filename else "audio.wav" # 파일명 안전 처리
    audio_file = (filename, audio_bytes, "audio/wav")

    stt_start = time.time()
    transcript = client.audio.transcriptions.create(
        model="whisper-1",
        file=audio_file,
        language="ko"
    )
    stt_end = time.time()
    logger.info(f"✅ STT 완료: '{transcript.text}' ({stt_end - stt_start:.2f}초)")

    return transcript.text

# --- 예외 처리 적용된 N8N 실행 로직 ---
async def run_agent_workflow(user_text: str) -> str:
    """n8n 워크플로우 실행"""
    logger.info(f"🤖 n8n 요청 시작")
    payload = {"user_msg": user_text}

    async with httpx.AsyncClient() as http_client:
        n8n_start = time.time()
        response = await http_client.post(n8n_url, json=payload, timeout=20.0) # 타임아웃 20초
        response.raise_for_status()  # 4xx, 5xx 에러 시 예외 발생

        result = response.json()
        agent_msg = result.get("agent_msg")

        if not agent_msg:
            raise ValueError("n8n 응답에 agent_msg 키가 없습니다.")
        n8n_end = time.time()
        logger.info(f"✅ n8n 응답 수신 완료: {n8n_end - n8n_start:.2f}초)")

        return agent_msg


# --- 메인 엔드포인트 ---
@app.post("/chat")
async def voice_chat(file: UploadFile = File(...)):
    start_total = time.time()

    try:
        # [Step 1] STT 처리
        user_text = await run_stt(file)

        # [Step 2] 에이전트(n8n) 처리
        # 입력값이 없을 경우를 대비한 방어 로직
        if not user_text.strip():
            final_text = "말씀하신 내용을 잘 듣지 못했습니다. 다시 한 번 말씀해주세요."
        else:
            final_text = await run_agent_workflow(user_text)

        logger.info(f"🤖 에이전트 응답: {final_text}")

    except Exception as e:
        logger.error(f"❌ 에러 발생: {e}", exc_info=True)
        final_text = ERROR_MESSAGE_TEXT

    end_total = time.time()
    logger.info(f"⏱️ 첫 응답까지 소요 시간: {end_total- start_total:.2f}초")

    # [Step 3] TTS 스트리밍 반환 (성공/실패 메시지에 상관없이 수행)
    logger.info(f"🗣️ TTS 변환 시작")
    return StreamingResponse(
        safe_audio_generator(final_text),
        media_type="audio/mpeg"
    )