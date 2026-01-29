**실시간 음성 대화(Voice Bot) 에이전트**용 중앙 서버입니다.
FastAPI를 기반으로 N8N 워크플로우와 Streaming TTS를 결합하여 저지연 응답을 제공합니다.

## Key Features
* **Brain (Python/FastAPI):** STT/TTS 처리, 스트리밍 로직 및 N8N 통신 제어.
* **Tools (n8n):** LLM 에이전트 로직, 외부 서비스 연동 및 워크플로우 처리.
* **Dockerized:** Docker Compose를 활용한 원터치 배포 환경.
* **CI/CD Ready:** Jenkins를 통한 자동 빌드 및 배포 파이프라인 구성.

## Tech Stack
* **Language:** Python 3.10
* **Framework:** FastAPI
* **AI Agent:** GPT-5.2 (via N8N Workflow), Postgres
* **STT:** OpenAI Whisper-1
* **TTS:** Edge-TTS (Streaming Support)
* **Infrastructure:** Docker, Docker Compose, NVIDIA Jetson
* **CI/CD:** Jenkins

## API Endpoints

### Voice Chat
메인 대화 엔드포인트입니다. 오디오 입력을 받아 처리 후 응답합니다.

* **URL:** `POST /chat`
* **Description:** 음성 파일(UploadFile)을 받아 STT 변환 -> N8N 에이전트 추론 -> TTS 오디오 스트리밍 응답.

## Settings
- `.env`에 `GMS_KEY`, `GMS_OPENAI_BASE_URL`, `N8N_WEBHOOK_URL` 설정 필요
