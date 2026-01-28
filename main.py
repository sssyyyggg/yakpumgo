import asyncio
import json
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from camera import CameraStream
from scanner import ScannerLogic

app = FastAPI()

# 전역 인스턴스 생성
camera_stream = CameraStream()


# --- FastAPI 수명주기 관리 ---
@app.on_event("startup")
async def startup_event():
    # 서버 켜질 때 카메라 워밍업 시작 (반응 속도 극대화)
    camera_stream.start()


@app.on_event("shutdown")
async def shutdown_event():
    camera_stream.stop()


# 사용자별 상태 관리가 필요하다면 웹소켓 안에서 인스턴스 생성
# 여기서는 전역 예시
scanner_logic = ScannerLogic()


# --- WebSocket 엔드포인트 ---
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()

    try:
        # 수신 태스크 생성
        receive_task = asyncio.create_task(handle_receive(websocket))

        # 송신 루프 (직접 구현)
        while True:
            # 1. 스캔 활성화 상태인지 확인
            if scanner_logic.active_scan:
                # 2. 카메라 스레드에서 최신 프레임 빼오기
                frame = camera_stream.get_frame()

                if frame is not None:
                    # 3. 인식 로직 수행 (CPU 바운드 작업은 여기서)
                    # 비동기 루프를 막지 않기 위해 run_in_executor 사용 권장 (선택사항이나 고성능 필수시 적용)
                    loop = asyncio.get_running_loop()
                    new_codes = await loop.run_in_executor(None, scanner_logic.process, frame)

                    if new_codes:
                        await websocket.send_json({
                            "type": "result",
                            "data": new_codes
                        })

                # 프레임 처리 간격 (너무 빠르면 CPU 과부하, 0.03~0.05 추천)
                await asyncio.sleep(0.05)
            else:
                # 스캔 중지 상태면 대기
                await asyncio.sleep(0.1)

            # 연결 확인용 (receive_task가 죽었는지 체크)
            if receive_task.done():
                break

    except WebSocketDisconnect:
        print("Client Disconnected")
    finally:
        receive_task.cancel()


async def handle_receive(websocket: WebSocket):
    try:
        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)
            if msg.get("command") == "START":
                scanner_logic.start_scan()
                await websocket.send_json({"status": "started"})
            elif msg.get("command") == "STOP":
                scanner_logic.stop_scan()
                await websocket.send_json({"status": "stopped"})
    except WebSocketDisconnect:
        pass