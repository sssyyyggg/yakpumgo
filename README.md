# A101 Team README

# S14P11A101 Smart Fridge Platform

약품고/스마트 냉장고 통합 시스템의 최종 결과물 리드미입니다. 프론트엔드, 백엔드, Jetson AI(음성/비전), 하드웨어(Arduino/Raspberry Pi)까지 전체 구성을 아우릅니다.

---

## 사진/다이어그램 위치 제안

아래 위치에 이미지를 넣으면 이해가 빠릅니다. 필요 시 `docs/images/` 경로로 맞춰 교체하세요.

- 프로젝트 히어로 이미지(제품 사진, 시연 컷): `![hero](docs/images/hero.jpg)`
- 시스템 아키텍처 다이어그램(서비스 연결 구조): `![architecture](docs/images/architecture.png)`
- 주요 화면 캡처(프론트 주요 플로우): `![ui-overview](docs/images/ui-overview.png)`
- 하드웨어 실물/배선(센서, RFID, 서보): `![hardware-setup](docs/images/hardware-setup.jpg)`
- Jetson 카메라 스트림/바코드 인식 예시: `![vision-demo](docs/images/vision-demo.png)`

---

## 시스템 구성

- **Frontend**: 약품고 UI (Vite + React)
- **Backend**: FastAPI 기반 API 서버
- **Jetson AI**: 음성 대화 서버 + 비전/바코드 서버 (Docker)
- **Hardware**: Arduino 센서/서보 + Raspberry Pi 브리지

---

## 기술 스택

- **Frontend**: Vite 6, React 18, TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, Zustand
- **Backend**: FastAPI, SQLAlchemy, PostgreSQL, Redis(선택)
- **AI / Vision**: Jetson Orin Nano, FastAPI, OpenCV, zxing-cpp, Whisper, Edge-TTS
- **Hardware**: Arduino (Uno/Nano), Raspberry Pi, RC522 RFID, DHT11, PCA9685, 서보

---

## 환경별 버전

| 영역 | 권장/필수 버전 |
| --- | --- |
| Frontend | Node.js 20+ |
| Backend | Python 3.12+ |
| Jetson Agent | Python 3.10 |
| Jetson Vision | Python 3.x (Jetson) |
| Database | PostgreSQL (필수) |
| Cache | Redis (선택, 권장) |
| Hardware | Arduino IDE, Python 3 (Raspberry Pi) |

---

## 빠른 실행 요약

### 1) Backend (FastAPI)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2) Frontend (Vite + React)

```bash
npm install
npm run dev
```

```bash
npm run build
```

### 3) Jetson AI (Docker Compose)

```bash
docker-compose up -d --build
docker logs -f fridge-agent
docker logs -f fridge-vision
```

### 4) Hardware (Arduino + Raspberry Pi)

Arduino

1. `arduino/sensor_hub/sensor_hub.ino` 열기
2. 보드/포트 선택 후 업로드

Raspberry Pi

```bash
python3 -m pip install pyserial
python3 rpi/bridge_app.py
```

---

## 환경 변수

### Backend `.env`

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DBNAME
DB_SCHEMA=ypg_db_dev

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=0
REDIS_PASSWORD=
REDIS_CONNECT_TIMEOUT=1.0
REDIS_SOCKET_TIMEOUT=1.0

GMS_STT_URL=https://gms.ssafy.io/gmsapi/api.openai.com/v1/audio/transcriptions
GMS_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxx
```

### Frontend `.env`

```env
VITE_BACKEND_BASE=http://localhost:8000
VITE_SSE_URL=/sse/events
VITE_CHAT_ENDPOINT=/chat
VITE_CHAT_BASE=
VITE_BARCODE_WS_URL=ws://localhost:8001/ws
VITE_JETSON_WS_URL=ws://<JETSON_IP>:<PORT>/ws
VITE_UNTAG_HTTP_HOST=localhost
VITE_UNTAG_HTTP_PORT=8091
```

---

## 서비스 구성 상세

### Backend

- **API 문서**: `/docs` (리버스 프록시 사용 시 `/backend/docs`)
- **헬스 체크**: `GET /health`
- 도메인: 재고, 온도, 입고/불출/폐기, 인수인계, 세션, 로그, 관리자, 보고서 등

### Frontend

- **개발 서버**: 기본 3000 포트
- **빌드 출력**: `build/`
- **SPA 라우팅**: `nginx.conf`로 처리
- **Routing**: `/login` 제외 전 화면 태깅 인증 필요

### Jetson AI

**Agent Server (Voice)**
- STT, LLM/N8N, TTS 처리
- REST API: `POST /chat`, `GET /chat/reset-memory`

**Vision Server**
- 바코드 스캔, 영상 스트리밍
- WebSocket: `/ws` (제어/데이터), `/ws/video` (영상)

### Hardware

- Arduino 센서/서보 제어
- Raspberry Pi UART 브리지
- UART Baud Rate: `19200`

---

## 하드웨어 배선 요약

센서/모듈 연결은 `arduino/sensor_hub/sensor_hub.ino` 기준입니다.  
상세 배선표는 하드웨어 리드미 문서를 참고하세요.

---

## 개발/운영 참고

- Redis는 연결 실패 시 일부 기능만 503 처리
- Jetson 영상 스트림은 MJPEG Binary 송출, 프론트에서 URL revoke 필요
- Raspberry Pi에서 Serial 로그인 쉘 비활성화 필요

---

## 세부 문서

- Frontend 상세: `README_fe.md`
- Backend 상세: `README_be.md`
- Jetson AI 상세: `README_ai.md`
- Hardware 상세: `README_hw.md`

---

## 디렉토리 구조 (예시)

```
frontend/
backend/
jetson_ai/
hardware/
```

---

## 라이선스 및 출처

프론트엔드 저작권 및 출처는 `src/Attributions.md` 참고.


## Team Explanation
![team_explanation](./README_material/Team_A101_A5_Poster.png)

## Ground Rule
![ground_rule](./README_material/Ground_rule.jpg)
