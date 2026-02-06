# 📷 Barcode Scanner Server
**실시간으로 DataMatrix를 인식**하고, 
**WebSocket**을 통해 프론트엔드로 데이터를 전송하는 Python 서버입니다.
Jetson Orin Nano에 배포 예정입니다.

현재는 바코드 스캔 로직만 포함되었으나,
Jetson에서의 영상 처리 기능을 기반으로 관리되는 레포이므로
브랜치명은 `vision`으로 관리합니다.

## Barcode Scanner & Camera WebSocket API

바코드 스캔 서버와 통신하기 위한 웹소켓 명세입니다.
성능 최적화를 위해 **제어/데이터 채널**과 **영상 스트리밍 채널**을 분리하여 운영합니다. 프론트엔드에서는 두 개의 소켓을 각각 연결해야 합니다.

### 1. 연결 정보 요약 (Connection Info)

| 채널 (Channel) | URL Path | 용도 | 데이터 형식 |
| --- | --- | --- | --- |
| **제어 및 데이터** | `/ws` | 스캔 시작/중지 명령, 스캔된 바코드 결과 수신 | `JSON` (Text) |
| **영상 스트리밍** | `/ws/video` | 실시간 카메라 프리뷰 수신 (CCTV 역할) | `Binary` (JPEG Image) |

* **Base URL:** `ws://<SERVER_IP>:<PORT>`
* **Protocol:** WebSocket

---

### 2. 채널 A: 제어 및 데이터 (`/ws`)

스캔 로직을 제어하고 인식된 바코드 정보를 텍스트(JSON)로 주고받습니다.
**연결(Connect) → 스캔 시작(START) → 데이터 수신(Listening) → 종료(STOP)** 흐름으로 제어합니다.

#### 2-1. 요청 메시지 (Client ➔ Server)

`action`과 `data` 필드를 포함한 JSON 포맷으로 명령을 전송합니다.

| Action | `data` (Payload) | 설명 | 비고 |
| --- | --- | --- | --- |
| **`START`** | - | 스캔을 시작합니다. (기존 스캔 기록 초기화) | 연결 직후 전송 권장 |
| **`STOP`** | - | 스캔을 일시 중지합니다. (CPU 절약) | 화면 이탈 시 필수 전송 |
| **`FORGET`** | `"880123..."` | **특정 바코드의 인식 기록을 서버 메모리에서 삭제합니다.** | 아이템 삭제 후 재인식 필요 시 사용 |

**예시:**

```javascript
// 제어용 소켓 생성
const controlSocket = new WebSocket("ws://localhost:8000/ws");

// 스캔 시작 (기존 기록 리셋)
controlSocket.send(JSON.stringify({ action: "START" }));

// [NEW] 특정 바코드 재인식 요청 (삭제 후 다시 찍을 때)
controlSocket.send(JSON.stringify({ 
    action: "FORGET", 
    data: "8801234567890" 
}));

```

#### 2-2. 응답 메시지 (Server ➔ Client)

서버에서 오는 모든 메시지는 `type`과 `data`로 구성된 JSON 객체입니다.

* **`STATUS_CHANGE`**: `START`/`STOP` 명령 처리 결과 (`started` / `stopped`)
* **`SCAN_RESULT`**: 바코드 인식 성공 시, 바코드 번호 배열 반환
* **`ERROR`**: JSON 형식 오류 등

```json
// 스캔 결과 예시
{
  "type": "SCAN_RESULT",
  "data": ["8801234567890", "8809876543210"] 
}

```

---

### 3. 채널 B: 영상 스트리밍 (`/ws/video`) **[NEW]**

실시간 카메라 화면을 수신합니다. 텍스트가 아닌 **바이너리(Binary Bytes)** 형태로 데이터가 전송됩니다.

* **전송 방식:** Motion JPEG (각 프레임을 개별 JPEG 이미지로 전송)
* **해상도:** 640x480 (네트워크 상황에 따라 320x240 등으로 변동 가능)
* **FPS:** 약 30FPS

#### 3-1. 데이터 수신 및 렌더링 (Server ➔ Client)

서버는 별도의 JSON 래핑 없이 **순수 이미지 바이너리(Blob)**를 지속적으로 보냅니다.
프론트엔드에서는 이를 받아 `Blob` 객체로 변환 후 `<img>` 태그의 `src`를 갱신해야 합니다.

**구현 예시 (JavaScript):**

```javascript
const videoSocket = new WebSocket("ws://localhost:8000/ws/video");
const imgElement = document.getElementById("live-view"); // <img id="live-view"> 태그 필요

videoSocket.onmessage = function(event) {
    // 1. 수신된 데이터(Blob)를 이미지 URL로 변환
    const blob = new Blob([event.data], { type: "image/jpeg" });
    const url = URL.createObjectURL(blob);
    
    // 2. 이미지 태그 소스 갱신
    // 이전 프레임의 메모리 해제를 위해 onload 활용 권장
    imgElement.onload = () => {
        URL.revokeObjectURL(imgElement.src); // 중요: 이전 URL 메모리 해제 (Memory Leak 방지)
    };
    
    imgElement.src = url;
};

```

> **⚠️ 주의사항:** > 영상 스트림은 데이터 수신량이 많습니다.
> SPA(React, Vue 등) 환경에서는 컴포넌트가 언마운트(Unmount)될 때 반드시 `socket.close()`를 호출하여 연결을 끊어야 네트워크 및 메모리 누수를 방지할 수 있습니다.