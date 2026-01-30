# 스마트 냉장고 음성 챗봇 중앙 서버
**실시간 음성 대화(Voice Bot) 에이전트**용 중앙 서버입니다.
FastAPI를 기반으로 N8N 워크플로우와 Edge-TTS를 결합하여 안정적이고 빠른 음성 대화 경험을 제공합니다.

## Key Features

* **Brain (Python/FastAPI):** STT/TTS 처리 및 N8N 통신 제어.
* **Tools (n8n):** LLM 에이전트 로직, 외부 서비스 연동 및 워크플로우 처리.
* **Dockerized:** Docker Compose를 활용한 원터치 배포 환경.
* **CI/CD Ready:** Jenkins를 통한 자동 빌드 및 배포 파이프라인 구성.

## Tech Stack

* **Language:** Python 3.10
* **Framework:** FastAPI
* **AI Agent:** GPT-5.2 (via N8N Workflow), Postgres
* **STT:** OpenAI Whisper-1
* **TTS:** Edge-TTS (In-Memory Processing)
* **Infrastructure:** Docker, Docker Compose, NVIDIA Jetson
* **CI/CD:** Jenkins

## API Endpoints

### Voice Chat
메인 대화 엔드포인트입니다. 오디오 입력을 받아 텍스트와 음성(Base64)을 포함한 JSON으로 응답합니다.

* **URL:** `POST /chat`
* **Content-Type:** `multipart/form-data`
* **Parameters:**
    * `file`: 사용자 음성 파일 (WAV, MP3 etc.)
* **Description:** 
  1. 사용자 음성 STT 변환 (Whisper)
  2. N8N 에이전트 워크플로우 실행 및 텍스트 응답 수신
  3. 텍스트를 음성으로 변환 (Edge-TTS, In-Memory)
  4. 결과 텍스트와 Base64 인코딩된 오디오 데이터 반환

#### Response Example (JSON)
성공/실패 여부(`status`)와 관계없이, 
사용자 경험을 위해 항상 `audio` 데이터(오류 안내 음성 포함)를 반환합니다.
(만약에 그것조차 실패하면 None이 될 수도 있음)

```json
{
  "status": "success",  // "success" 또는 "error"
  "text": "안녕하세요! 무엇을 도와드릴까요?",
  "audio": "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4..." // Base64 Encoded MP3 String
}
```

## Settings

* `.env` 파일에 아래 환경 변수 설정이 필요합니다.
* `GMS_KEY`: OpenAI API Key
* `GMS_OPENAI_BASE_URL`: OpenAI Base URL
* `N8N_WEBHOOK_URL`: N8N Agent Webhook URL
