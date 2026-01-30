# 📷 Barcode Scanner Server
**실시간으로 DataMatrix를 인식**하고, 
**WebSocket**을 통해 프론트엔드로 데이터를 전송하는 Python 서버입니다.
Jetson Orin Nano에 배포 예정입니다.

현재는 바코드 스캔 로직만 포함되었으나,
Jetson에서의 영상 처리 기능을 기반으로 관리되는 레포이므로
브랜치명은 `vision`으로 관리합니다.

## Barcode Scanner WebSocket API

바코드 스캔 서버와 통신하기 위한 웹소켓 명세입니다.
프론트엔드에서는 **연결(Connect) → 스캔 시작(START) → 데이터 수신(Listening) → 종료(STOP)** 흐름으로 제어합니다.

### 1. 연결 정보 (Connection)

* **URL:** `ws://<SERVER_IP>:<PORT>/ws`
* **Protocol:** WebSocket
* 사용 PORT는 배포 후 안내 예정


### 2. 요청 메시지 (Client ➔ Server)

서버의 상태를 제어하기 위해 JSON 포맷으로 명령을 전송합니다.
`FORGET` 명령의 경우 어떤 바코드를 삭제할지 `data` 필드에 포함해야 합니다.

**기본 구조:**

```json
{
  "action": "COMMAND_NAME",
  "data": "OPTIONAL_PAYLOAD" 
}

```

| Action | `data` (Payload) | 설명 | 비고 |
| --- | --- | --- | --- |
| **`START`** | - | 코드 스캔 루프를 활성화합니다. **(기존 스캔 기록 초기화)** | 연결 직후 보내야 스캔 시작됨 |
| **`STOP`** | - | 코드 스캔 루프를 중지합니다. (대기 모드) | 화면 이탈 시 필수 전송 |
| **`FORGET`** | `"880123..."` | **특정 바코드의 인식 기록을 서버 메모리에서 삭제합니다.** | 아이템 삭제 후 재인식 필요 시 사용 |

**예시:**

```javascript
// 스캔 시작 (기존 기록 리셋)
socket.send(JSON.stringify({ action: "START" }));

// 스캔 종료
socket.send(JSON.stringify({ action: "STOP" }));

// [NEW] 특정 바코드 재인식 요청 (삭제 후 다시 찍을 때)
socket.send(JSON.stringify({ 
    action: "FORGET", 
    data: "8801234567890" 
}));

```

---

### 3. 응답 메시지 (Server ➔ Client)

서버에서 오는 모든 메시지는 `type`과 `data`로 구성된 JSON 객체입니다.

#### A. 상태 변경 알림 (`STATUS_CHANGE`)

`START` / `STOP` 명령에 대한 서버의 처리 결과입니다.
스캔이 시작되었는지, 종료되었는지 그 변화를 알려줍니다.

```json
{
  "type": "STATUS_CHANGE",
  "data": "started"  // 또는 "stopped"
}

```

#### B. 스캔 결과 수신 (`SCAN_RESULT`)

바코드가 인식되었을 때 전송됩니다.
중복 처리 및 바코드 형식 유효 검증을 마친 데이터만 전송됩니다.

* **data:** 인식된 바코드 문자열들의 배열 (`Array<String>`)

```json
{
  "type": "SCAN_RESULT",
  "data": ["(01)08806411123459(17)101231(10)Q12345(21)A213291199"] 
}

```

> 💡 바코드 형식 유효성 및 중복 방지 검증을 마친 데이터만 전송됩니다.

#### C. 에러 발생 (`ERROR`)

JSON 파싱 실패나 서버 내부 로직 에러 시 전송됩니다.

```json
{
  "type": "ERROR",
  "data": "Invalid JSON format"
}

```

### 4. 구현 시나리오 (Implementation Patterns)

프론트엔드의 UX 기획에 따라 다양한 방식으로 구현할 수 있습니다.

#### [옵션 A] 연속 스캔 모드 (Speed 중시)

DB 조회는 비동기 처리 하여 반응성을 우선하고 싶을 때 사용합니다.

1. **진입:** 연결 후 `{ "action": "START" }`
2. **수신:** `SCAN_RESULT` 수신 시 리스트에 계속 추가 (UI Optimistic Update)
3. **병렬 처리:** 백엔드 API 요청을 비동기로 던져두고, 계속 다음 바코드 스캔 대기
4. **이탈:** 화면 나갈 때 `{ "action": "STOP" }`

#### [옵션 B] 단일 스캔 & 검증 모드 (Safety 중시)

DB 조회를 동기로 안정적으로 처리하고 싶을 때 사용합니다.

1. **진입:** 연결 후 `{ "action": "START" }`
2. **수신:** `SCAN_RESULT`가 오자마자 **즉시 `{ "action": "STOP" }` 전송**
3. **검증:** 스캔이 멈춘 상태에서 백엔드 API 조회 및 DB 업데이트 수행
4. **재개:** 모든 처리가 끝나면 다시 `{ "action": "START" }`를 보내 다음 스캔 대기

#### [옵션 C] 삭제 후 재인식 처리 (Re-scan Strategy)

사용자가 실수로 인식된 아이템을 삭제하고, 다시 찍으려 할 때의 처리 방법입니다.

1. **삭제:** 사용자가 UI에서 특정 아이템 삭제
2. **요청:** 프론트엔드에서 서버로 `{ "action": "FORGET", "data": "삭제한_바코드" }` 전송
3. **재인식:** 서버 메모리에서 해당 바코드가 지워졌으므로, 사용자가 다시 갖다 대면 `SCAN_RESULT`가 정상적으로 전송됨
