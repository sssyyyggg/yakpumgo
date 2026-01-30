import asyncio
import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from contextlib import asynccontextmanager
from utils.camera import CameraStream
from utils.scanner import ScannerLogic
import logging
# from fastapi.responses import StreamingResponse
# import time
# import io
# import cv2

# 로깅 설정 (에러 추적용)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 전역 인스턴스 생성
camera_stream = CameraStream()

# 사용자별 상태 관리가 필요하다면 웹소켓 안에서 인스턴스 생성, 일단 전역으로 구현
scanner_logic = ScannerLogic()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # -----------------------------------------------------
    # 1. [Startup] 서버 켜질 때 실행될 로직
    # -----------------------------------------------------
    logger.info("[System] 📷 카메라 워밍업 시작...")
    camera_stream.start()  # 스레드 시작

    yield   # FastAPI가 요청을 받을 준비를 마침

    # -----------------------------------------------------
    # 2. [Shutdown] 서버 꺼질 때 (Ctrl+C 등) 실행될 로직
    # -----------------------------------------------------
    logger.info("[System] 💤 카메라 리소스 정리 중...")
    camera_stream.stop()  # 스레드 종료 및 카메라 자원 해제
    logger.info("[System] 👋 서버 종료 완료")


# FastAPI 앱 생성 시 lifespan 파라미터 주입
app = FastAPI(lifespan=lifespan)


# --- WebSocket 엔드포인트 ---
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    receive_task = None

    try:
        # 수신 태스크 생성
        receive_task = asyncio.create_task(handle_receive(websocket))

        # 송신 루프 (Main Loop: 카메라 → 프론트)
        while True:
            # 스캔 로직 수행
            if scanner_logic.active_scan:
                frame = camera_stream.get_frame()
                if frame is not None:
                    # 블로킹 방지를 위한 Executor 실행
                    loop = asyncio.get_running_loop()
                    new_codes = await loop.run_in_executor(None, scanner_logic.process, frame)

                    if new_codes:
                        logger.info(f"[WS] 추가 스캔 내역: {new_codes}")
                        await websocket.send_json({
                            "type": "SCAN_RESULT",
                            "data": new_codes
                        })

                # 프레임 처리 간격 (너무 빠르면 CPU 과부하, 0.03~0.05 추천)
                await asyncio.sleep(0.05)
            else:
                # 스캔 중지 상태면 대기
                await asyncio.sleep(0.1)

            # 수신 태스크가 죽었는지(연결 끊김 등) 체크
            if receive_task.done():
                break
    except WebSocketDisconnect:
        logger.info("[WS] Client Disconnected")
    except Exception as e:
        logger.info(f"[WS] Error: {e}")
    finally:
        if receive_task and not receive_task.done():
            receive_task.cancel()
            try:
                await receive_task
            except asyncio.CancelledError:
                pass  # 취소 에러는 자연스러운 것이므로 무시
        logger.info("[WS] Clean up finished")


async def handle_receive(websocket: WebSocket):
    """클라이언트로부터 명령을 수신하는 전용 태스크"""
    try:
        while True:
            data = await websocket.receive_text()

            # JSON 파싱 에러 방지
            try:
                msg = json.loads(data)
            except json.JSONDecodeError:
                await websocket.send_json({
                    "type": "ERROR",
                    "data": "Invalid JSON format"
                })
                logger.info(f"[WS] 잘못된 JSON 형식 수신됨:\n{data}")
                continue

            command = msg.get("action", '')
            if command == "START":
                scanner_logic.start_scan()
                await websocket.send_json({
                    "type": "STATUS_CHANGE",
                    "data": "started"
                })
                logger.info("[WS] 스캔 시작 명령 수신")

            elif command == "STOP":
                scanner_logic.stop_scan()
                await websocket.send_json({
                    "type": "STATUS_CHANGE",
                    "data": "stopped"
                })
                logger.info("[WS] 스캔 중지 명령 수신")

            elif command == "FORGET":
                code = msg.get("data", '')
                scanner_logic.forget_scan(code)
                logger.info(f"[WS] 스캔 내역 삭제 명령 수신 {code}")


    except WebSocketDisconnect:
        # 여기서 에러가 나면 상위 루프(receive_task.done())에서 감지됨
        logger.info("[WS] 수신 루프 종료")

# 카메라 영상 확인용 엔드포인트
# def generate_frames():
#     while True:
#         frame = camera_stream.get_frame()
#         if frame is not None:
#             # 이미지를 jpg로 인코딩
#             _, buffer = cv2.imencode('.jpg', frame)
#             frame_bytes = buffer.tobytes()
#             # MJPEG 포맷으로 전송
#             yield (b'--frame\r\n'
#                    b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
#         time.sleep(0.05)
#
#
# @app.get("/video")
# async def video_feed():
#     return StreamingResponse(generate_frames(), media_type="multipart/x-mixed-replace; boundary=frame")
