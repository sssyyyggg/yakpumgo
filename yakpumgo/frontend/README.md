# 약품고 (Yakpumgo)

This is a code bundle for 약품고. The original project is available at https://www.figma.com/design/LWQWDPSCvifh3bbRYF0mYs/%EC%95%BD%ED%92%88%EA%B3%A0.

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

## API 연결 및 Mock 설정

이 프로젝트는 백엔드 구현이 없을 때도 화면 개발이 가능하도록 **Mock 기반 API**를 지원합니다.

### 환경변수

`.env.development` 예시:

```env
VITE_USE_MOCK=true
VITE_USE_MOCK_TEMPERATURE=false
VITE_USE_MOCK_ALERT=false
VITE_USE_MOCK_AUTH=false
VITE_USE_MOCK_SSE=false
VITE_BACKEND_BASE=https://ssafya101.duckdns.org/backend
VITE_SSE_URL=https://ssafya101.duckdns.org/backend/sse/events
VITE_CHAT_BASE=https://ssafya101.duckdns.org/backend
```

- `VITE_USE_MOCK=true`이면 기본적으로 모든 API가 mock으로 동작합니다.
- `VITE_USE_MOCK_TEMPERATURE/ALERT/AUTH/SSE/CHAT`로 모듈별 mock을 개별 해제할 수 있습니다.
- 실제 API 호출은 `VITE_BACKEND_BASE`를 기준으로 구성됩니다.

## 최근 리팩토링 요약 (API/성능)

- **중복 GET 호출 제거**: 동일 요청이 동시에 여러 번 발생할 경우 in-flight dedupe로 1회만 호출
- **레이스 컨디션 방지**: 온도 대시보드 등에서 이전 응답이 최신 상태를 덮어쓰지 않도록 요청 ID 가드 추가
- **언마운트 후 setState 방지**: 화면 이동 직후 늦게 도착한 응답이 상태를 변경하지 않도록 방어 처리

## 백엔드에서 API 추가 시 프론트엔드 연동 방법

1. **API 모듈 생성**
   - `src/api/<feature>.ts` 파일을 만들고 API 호출 함수를 정의합니다.
   - 모든 호출은 `src/api/client.ts`의 `getJson/postJson/patchJson`을 사용하세요.

2. **타입 정의**
   - 요청/응답 타입을 해당 모듈에 정의하거나 `src/api/types/` 아래에 분리합니다.

3. **Mock 지원 (선택)**
   - 해당 모듈에 mock 데이터를 정의하고 `MOCK_FLAGS`로 분기합니다.
   - 예: `if (MOCK_FLAGS.inventory) return Promise.resolve(mockData);`

4. **UI에서는 API 함수만 호출**
   - 컴포넌트/Provider에서 직접 `fetch`하지 말고 모듈 함수를 호출합니다.

### 예시 템플릿

```ts
// src/api/inventory.ts
import { getJson, patchJson, MOCK_FLAGS } from "@/api/client";

export interface InventoryItem {
  id: number;
  name: string;
  quantity: number;
}

export interface InventoryResponse {
  items: InventoryItem[];
}

const mockInventory: InventoryResponse = {
  items: [],
};

export const fetchInventory = () => {
  if (MOCK_FLAGS.inventory) return Promise.resolve(mockInventory);
  // API CALL: GET /inventory
  return getJson<InventoryResponse>("/inventory");
};

export const updateInventory = (id: number, payload: Partial<InventoryItem>) => {
  if (MOCK_FLAGS.inventory) return Promise.resolve();
  // API CALL: PATCH /inventory/{id}
  return patchJson<void>(`/inventory/${id}`, payload);
};
```
