# 🧊 Smart Refrigerator AI System (Jetson)

**스마트 냉장고 기능 중 Jetson에 배포되는 시스템**이 여기서 관리됩니다.
NVIDIA Jetson Orin Nano 환경에서 **음성 대화 서버**와 
**비전 인식 서버**가 **각각 독립된 Docker 컨테이너**로 구동됩니다.

> **📂 Deployment Context**
> 이 프로젝트는 `deploy/jetson` 브랜치에서 관리되며, 최종 배포 시 `jetson_ai` 디렉토리 하위에 위치하게 됩니다.
> `docker-compose`를 통해 두 개의 서비스가 동시에 실행됩니다.

---

## 🏗️ System Architecture

이 시스템은 두 개의 주요 마이크로서비스로 구성됩니다.

| Service | Role | Container Name | Protocol |
| --- | --- | --- | --- |
| **1. Agent Server** | **[Brain]** 음성 인식(STT), 대화 처리(LLM/N8N), 음성 합성(TTS) | `smart-fridge-agent` | HTTP (REST) |
| **2. Vision Server** | **[Eyes]** 실시간 바코드 스캔, 영상 스트리밍 | `smart-fridge-vision` | WebSocket |

---

## 🚀 Deployment (Docker Compose)

두 서버를 한번에 실행하기 위해 프로젝트 루트(`jetson_ai`)에서 Docker Compose를 사용합니다.

```bash
# 1. 컨테이너 빌드 및 실행 (Background)
docker-compose up -d --build

# 2. 로그 확인 (Agent)
docker logs -f fridge-agent

# 3. 로그 확인 (Vision)
docker logs -f fridge-vision

```

---

# 🎤 Service 1: Voice Agent Server

**실시간 음성 대화(Voice Bot)를 담당하는 중앙 서버**입니다.
FastAPI를 기반으로 STT/TTS를 처리하며, N8N 워크플로우와 통신하여 지능적인 답변을 생성합니다.

## Tech Stack (Agent)

* **Framework:** FastAPI (Python 3.10)
* **AI Logic:** GPT-5.2 (via N8N Workflow)
* **Audio:** OpenAI Whisper-1 (STT), Edge-TTS (In-Memory Processing)
* **Infra:** Docker

## API Documentation (REST)

### 1. Voice Chat (`POST /chat`)

사용자의 음성을 입력받아 **텍스트 답변, 오디오(TTS), 시각적 데이터(테이블)**를 반환합니다.

* **Content-Type:** `multipart/form-data`
* **Parameters:**
* `session_id` (Query): 대화 세션 ID
* `file` (Body): 사용자 음성 파일 (WAV, MP3 등)

**Response Example:**

```json
{
  "status": "success",
  "user_msg": "재고 현황 좀 보여줘",
  "agent_msg": "네, 현재 확인된 재고 목록입니다.",
  "table_data": [
    {
      "type": "table_block",
      "title": "현재 냉장고 재고 목록",
      "html": "<div class='sql-wrapper'><table>...</table></div>"
    }
  ],
  "audio": "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4..."
}

```

> *Note:* `audio` 필드는 Base64로 인코딩된 MP3 데이터입니다.

### 2. Reset Memory (`GET /chat/reset-memory`)

특정 세션의 대화 기억(Context)을 초기화합니다.

* **Query:** `session_id`

---

# 📷 Service 2: Vision & Barcode Server

**카메라/영상 처리를 담당하는 서버**입니다.
Jetson Orin Nano의 자원을 활용하여 바코드를 실시간으로 인식하고, 프론트엔드에 영상 스트림을 송출합니다.

## Tech Stack (Vision)

* **Framework:** Python (Async/WebSocket)
* **Core:** OpenCV, zxing-cpp(DataMatrix Scanning)
* **Protocol:** WebSocket (Dual Channel)

## API Documentation (WebSocket)

성능 최적화를 위해 **스캔 제어 채널**과 **영상 스트리밍 채널**이 분리되어 있습니다. 
프론트엔드는 두 개의 소켓을 연결해야 합니다.

### Channel A: Control & Data (`/ws`)

스캔 로직 제어 및 인식된 바코드 데이터 수신 (JSON 통신).

**Commands (Client → Server):**

* `{"action": "START"}` : 스캔 시작 (기존 기록 리셋)
* `{"action": "STOP"}` : 스캔 일시 중지 (화면 이탈 시 필수)
* `{"action": "FORGET", "data": "CODE..."}` : 특정 바코드 재인식을 위해 기록 삭제

**Responses (Server → Client):**

* **`SCAN_RESULT`**: `{"type": "SCAN_RESULT", "data": ["880123...", "880456..."]}`

### Channel B: Video Streaming (`/ws/video`)

실시간 카메라 프리뷰 수신 (Binary/MJPEG).

* **Format:** Motion JPEG (Binary Bytes)
* **Usage:** 서버에서 오는 Binary Blob을 받아 `<img>` 태그의 `src`로 렌더링.

**Client-side Implementation Note:**

> 메모리 누수 방지를 위해 `URL.createObjectURL(blob)` 사용 시, 이전 프레임의 URL을 반드시 `URL.revokeObjectURL()`로 해제해야 합니다. 또한 컴포넌트 언마운트 시 소켓 연결을 반드시 종료(`close`)해주세요.