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

## API Documentation

### 1. Voice Chat

사용자의 음성을 입력받아 STT(Whisper)로 변환하고, AI Agent(n8n)를 통해 **텍스트 답변, 오디오(TTS), 그리고 시각적 데이터(테이블)**를 반환합니다.

* **URL:** `/chat`
* **Method:** `POST`
* **Content-Type:** `multipart/form-data`
* **Query Parameters:**
* `session_id` (string, required): 대화 컨텍스트 유지를 위한 고유 세션 ID


* **Form Data (Body):**
* `file` (file, required): 사용자 음성 파일 (WAV, MP3, M4A 등)


* **Description:**
1. **STT:** 업로드된 음성 파일을 텍스트로 변환 (OpenAI Whisper)
2. **Agent:** 변환된 텍스트와 `session_id`를 n8n 워크플로우로 전송
3. **Parsing:** n8n 응답에서 **음성 안내용 텍스트**와 **조회된 테이블 데이터**를 분리
4. **TTS:** 텍스트 부분만 추출하여 음성(MP3)으로 변환 후 Base64 인코딩
5. **Response:** 사용자 발화, 에이전트 텍스트, **테이블 데이터 배열**, 오디오 데이터를 JSON으로 반환


* **Response Structure:**
* `status` (string): 요청 처리 상태 (`success` | `error`)
* `user_msg` (string): 인식된 사용자 발화 내용
* `agent_msg` (string): AI의 답변 텍스트 (채팅 말풍선 및 TTS용)
* `table_data` (array): SQL 조회 결과 등 시각화가 필요한 테이블 데이터 리스트 (없을 경우 빈 배열 `[]`)
* `type` (string): 데이터 타입 (예: `"table_block"`)
* `title` (string): 테이블 제목
* `html` (string): 렌더링 가능한 HTML 문자열


* `audio` (string): Base64로 인코딩된 MP3 음성 데이터 (TTS 결과)


* *Note:* 처리 중 에러 발생 시, `status`는 "error"가 되며 오류 안내 음성이 `audio` 필드에 포함됩니다.

#### Response Example (JSON)

```json
{
  "status": "success",
  "user_msg": "재고 현황 좀 보여줘",
  "agent_msg": "네, 현재 확인된 재고 목록과 유효기간 임박 상품을 띄워드릴게요.",
  "table_data": [
    {
      "type": "table_block",
      "title": "현재 냉장고 재고 목록",
      "html": "<div class='sql-wrapper'><table><thead><tr><th>품목명</th><th>수량</th></tr></thead><tbody><tr><td>류케란정</td><td>75</td></tr></tbody></table></div>"
    },
    {
      "type": "table_block",
      "title": "유효기간 임박 리스트 (Top 5)",
      "html": "<div class='sql-wrapper'><table>...</table></div>"
    }
  ],
  "audio": "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4..." 
}

```

---

### 2. Reset Memory

특정 세션의 대화 기억(Context)을 초기화합니다. 새로운 주제로 대화를 시작하거나 이전 맥락을 지울 때 사용합니다.

* **URL:** `/chat/reset-memory`
* **Method:** `GET`
* **Query Parameters:**
* `session_id` (string, required): 초기화할 대상 세션 ID


* **Description:**
1. n8n의 메모리 초기화 웹훅을 호출하여 Vector DB(또는 Chat Memory)에 저장된 해당 세션의 데이터를 삭제합니다.
2. 삭제 성공 여부를 반환합니다.



#### Response Example (JSON)

```json
{
  "status": "success",
  "message": "Session user_123 memory cleared successfully."
}

```