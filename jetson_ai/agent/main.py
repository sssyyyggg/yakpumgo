from fastapi import FastAPI, UploadFile, File, HTTPException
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
async def run_agent_workflow(user_text: str, session_id: str) -> str:
    """
    n8n 워크플로우 실행 및 구조화된 데이터 반환
    Returns:
        dict: { "text": str, "tables": list }
    """
    logger.info(f"🤖 n8n 요청 시작")
    payload = {
        "user_msg": user_text,
        "session_id": session_id
    }

    async with httpx.AsyncClient() as http_client:
        n8n_start = time.time()
        try:
            response = await http_client.post(n8n_url, json=payload, timeout=120.0)
            response.raise_for_status()

            result = response.json()

            # n8n의 변경된 응답 구조 파싱
            # 구조: { "agent_msg": { "type": "text", "content": "..." }, "table_refs": [...] }

            agent_msg = result.get("agent_msg", '')
            table_refs = result.get("table_refs", [])

            if agent_msg == '':
                logger.warning("⚠️ n8n 응답에 텍스트 내용이 없습니다.")
                # 빈 문자열이라도 반환 (에러 raise 대신 안내 멘트 처리 가능)

            n8n_end = time.time()
            logger.info(f"✅ n8n 응답 수신 완료: {n8n_end - n8n_start:.2f}초")

            return {
                "text": agent_msg,  # TTS 및 채팅창 표시용 텍스트
                "tables": table_refs  # HTML 테이블 데이터 배열
            }

        except Exception as e:
            logger.error(f"❌ n8n 통신 오류: {e}")
            raise e


# --- 메인 엔드포인트 ---
@app.post("/chat")
async def voice_chat(session_id: str, file: UploadFile = File(...)):
    start_total = time.time()
    user_text = "(음성 인식 실패)"
    final_text = "(요청 실패)"
    table_data = []  # 테이블 데이터 초기화
    status = "success"

    try:
        # [Step 1] STT 처리
        user_text = await run_stt(file)

        # [Step 2] 에이전트(n8n) 처리
        # 입력값이 없을 경우를 대비한 방어 로직
        if not user_text.strip():
            final_text = "말씀하신 내용을 잘 듣지 못했습니다. 다시 한 번 말씀해주세요."
        else:
            agent_result = await run_agent_workflow(user_text=user_text, session_id=session_id)

            final_text = agent_result.get("text", "")
            table_data = agent_result.get("tables", [])

        if final_text == '':
            final_text = ERROR_MESSAGE_TEXT

        logger.info(f"🤖 에이전트 응답: {final_text}")
        logger.info(f"📊 포함된 테이블 수: {len(table_data)}")

    except Exception as e:
        logger.error(f"❌ 에러 발생: {e}", exc_info=True)
        final_text = ERROR_MESSAGE_TEXT
        status = "error"
        table_data = []  # 에러 시 테이블 비움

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
        "user_msg": user_text,
        "agent_msg": final_text,  # 원본 텍스트
        "table_data": table_data,  # 프론트엔드 렌더링용 테이블 배열
        "audio": audio_base64  # 오디오 데이터 (Base64 String)
    })

@app.get("/chat/reset-memory")
async def reset_chat_memory(session_id: str):
    """
    특정 세션의 대화 기억을 초기화하기 위해 n8n Webhook을 호출합니다.
    """
    logger.info(f"🤖 n8n 메모리 삭제: session_id = {session_id}")
    params = {
        "session_id": session_id
    }

    try:
        async with httpx.AsyncClient() as http_client:
            response = await http_client.get(n8n_url + "/reset-memory", params=params, timeout=5.0)  # 타임아웃 5초
            response.raise_for_status()  # 4xx, 5xx 에러 시 예외 발생

            result = response.json()
            agent_msg = result.get("agent_msg")

        # n8n 응답 상태 확인
        if response.status_code == 200:
            return {
                "status": "success",
                "message": f"Session {session_id} memory cleared successfully."
            }
        else:
            # n8n 쪽에서 에러가 난 경우
            raise HTTPException(
                status_code=response.status_code,
                detail=f"Failed to clear memory via n8n. Code: {response.status_code}"
            )

    except httpx.RequestError as exc:
        # 네트워크 에러 등 연결 실패 시
        print(f"Connection error to n8n: {exc}")
        raise HTTPException(status_code=500, detail="Failed to connect to n8n server.")
