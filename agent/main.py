from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from dotenv import load_dotenv
import edge_tts
import os
import httpx
import time
import logging
import base64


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

# --- TTS 생성 함수 (스트리밍 X, 전체 생성 O) ---
async def generate_audio_bytes(text: str) -> bytes:
    """텍스트를 음성(mp3) 바이너리로 변환하여 반환"""
    communicate = edge_tts.Communicate(text, TTS_VOICE)
    audio_data = b""

    # edge_tts는 기본적으로 비동기 스트림을 제공하므로, 이를 모아서 합침
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_data += chunk["data"]

    return audio_data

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
        response = await http_client.post(n8n_url, json=payload, timeout=120.0) # 타임아웃 120초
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

    final_text = ""
    status = "success"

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
        status = "error"

    end_total = time.time()

    # [Step 3] TTS 스트리밍 반환 (성공/실패 메시지에 상관없이 수행)
    logger.info(f"🗣️ TTS 변환 시작")

    try:
        # 원래 하려던 멘트 변환 시도
        audio_bytes = await generate_audio_bytes(final_text)
        audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
    except Exception as e:
        # TTS 생성 중 에러 발생 시 (AI 텍스트 이상 등)
        logger.error(f"⚠️ TTS 스트리밍 중단됨 (원인: {e}). 오류 안내 방송으로 전환합니다.")
        status = "error"
        # 여기서 예외를 뱉지 않고, 침착하게 '오류 안내 음성'을 이어서 스트리밍합니다.
        try:
            audio_bytes = await generate_audio_bytes(ERROR_MESSAGE_TEXT)
            audio_base64 = base64.b64encode(audio_bytes).decode('utf-8')
        except Exception as final_error:
            # 오류 안내조차 실패하면 정말 어쩔 수 없음 (로그만 남김)
            logger.critical(f"❌ 오류 안내 음성 생성조차 실패: {final_error}")
            audio_base64 = None

    logger.info(f"⏱️ 음성 응답까지 소요 시간: {end_total - start_total:.2f}초")

    # JSON 응답 반환
    return JSONResponse(content={
        "status": status,
        "text": final_text,  # 원본 텍스트
        "audio": audio_base64  # 오디오 데이터 (Base64 String)
    })
