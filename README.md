# 약품고 프론트엔드 (Yakpumgo Frontend)
Vite + React + TypeScript 기반의 약품 관리 시스템 프론트엔드입니다. 카드 태깅 인증, 입고/불출/폐기, 재고·유효기간 관리, 온도 모니터링, 인수인계, 관리자/로그 조회, 음성 챗봇 등 현장 업무 플로우에 맞춘 화면과 상태 관리를 제공합니다.

**Tech Stack**
- Vite 6, React 18, TypeScript
- Tailwind CSS v4, shadcn/ui (Radix UI 기반)
- TanStack Query, Zustand
- react-router-dom v7
- Recharts, Motion

**Quick Start**
Node.js 20 이상을 권장합니다. `.env.development` 또는 `.env.production`에 `VITE_BACKEND_BASE`가 없으면 Vite 설정에서 오류가 발생합니다.
```bash
npm install
npm run dev
```
```bash
npm run build
```

**Environment**
- `VITE_BACKEND_BASE` (필수): API 기본 URL. `src/api/client.ts`와 Vite 프록시에서 사용.
- `VITE_SSE_URL`: SSE 이벤트 스트림 URL. 예: `/sse/events`.
- `VITE_CHAT_ENDPOINT`: 음성 챗봇 API 엔드포인트. 없으면 `VITE_CHAT_BASE` 또는 `VITE_BACKEND_BASE`로 폴백.
- `VITE_CHAT_BASE`: 챗봇 베이스 URL(옵션).
- `VITE_BARCODE_WS_URL`: 바코드 스캐너/카메라 WebSocket URL.
- `VITE_JETSON_WS_URL`: Jetson 카메라/스캐너 WebSocket URL(우선 사용).
- `VITE_UNTAG_HTTP_HOST`: 언태그(RPi) HTTP 호스트. 기본값 `localhost`.
- `VITE_UNTAG_HTTP_PORT`: 언태그(RPi) HTTP 포트. 기본값 `8091`.

Vite 개발 서버는 기본 3000 포트이며 `/sse`, `/user`, `/temperature`, `/sessions` 경로를 `VITE_BACKEND_BASE`로 프록시합니다. 빌드 출력 디렉터리는 `build/`입니다.

**Routing**
`/login`을 제외한 모든 화면은 태깅 인증 후 접근합니다.

| Path | Screen |
| --- | --- |
| `/login` | 카드 태깅 로그인 |
| `/` | 홈 |
| `/dispensing` | 불출 |
| `/dispensing-summary` | 불출 요약 |
| `/receiving-scan` | 입고 스캔 |
| `/receiving-summary` | 입고 요약 |
| `/inventory` | 재고 조회 |
| `/daily-inventory` | 일일 재고 조사 |
| `/item-edit` | 재고 상세/수정 |
| `/disposal-list` | 폐기 목록 |
| `/expiry-management` | 유효기간 관리 |
| `/handover` | 인수인계 목록 |
| `/handover-change` | 인수인계 진행 |
| `/temperature-dashboard` | 온도 대시보드 |
| `/temperature/events/:eventId` | 온도 이벤트 상세 |
| `/management` | 관리 메뉴 |
| `/admin` | 관리자 설정 |
| `/logs` | 로그 조회 |
| `/narcotic-locker` | 마약류 보관함 |

**Project Structure**
```
src/
├── api/                  # 백엔드 API 클라이언트
│   ├── schemas/          # outbound/discard 스키마
│   └── *.ts              # inventory, inbound/outbound, handover, temperature 등
├── assets/               # 사운드 등 정적 리소스
├── components/
│   ├── common/
│   │   ├── figma/
│   │   ├── layout/       # MainLayout, StatusBar, ChatbotButton
│   │   └── ui/           # shadcn/ui 컴포넌트
│   └── features/         # 기능별 Screen/Modal
├── hooks/                # useBarcodeScanner
├── providers/            # Auth/SSE/TemperatureAlert/Router
├── store/                # Zustand 스토어
├── styles/               # globals.css
├── types/                # speech-recognition.d.ts
├── App.tsx
├── main.tsx
└── Attributions.md
```

**State & Data Flow**
- Zustand 스토어: `authStore`, `receivingStore`, `dispensingStore`, `sessionStore`, `handoverStore`, `temperatureAlertStore`.
- TanStack Query: 온도, 인벤토리, 로그, 관리자 정책 등 서버 상태 캐시/동기화.
- `main.tsx`에서 개발 모드일 때 `window.__APP_DEBUG__`로 일부 스토어 접근 가능.

**Realtime & Device Integration**
- SSE(`SseProvider`): 태깅/언태깅, 온도 경보 이벤트 수신 및 화면 동기화.
- WebSocket(`useBarcodeScanner`): 바코드 스캔 수신 및 비프 사운드 재생.
- `VideoStreamPreview`: WS 스트림 이미지 프리뷰(카메라).
- 태깅/언태깅 사운드: `AuthSoundEffects`에서 재생.

**API Modules (src/api)**
- 공통: `client.ts`, `reports.ts`
- 인증/세션: `sessions.ts`, `user.ts`, `untag.ts`
- 입고/불출/폐기: `inbound.ts`, `outbound.ts`, `discard.ts`
- 재고/약품: `inventory.ts`, `medi.ts`
- 인수인계: `handover.ts`
- 온도/알림: `temperature.ts`, `temperatureAction.ts`, `alert.ts`
- 관리자/로그: `admin.ts`, `logs.ts`

**Build & Deploy**
- `vite build` 결과물은 `build/`에 생성됩니다.
- `Dockerfile`은 멀티 스테이지 빌드 후 Nginx에 정적 파일을 배포하며 `nginx.conf`에서 SPA 라우팅을 처리합니다.

**Notes**
- 라이선스 및 출처는 `src/Attributions.md`를 참고하세요.
