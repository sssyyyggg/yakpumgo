# 🚀 약품고 프론트엔드 (Yakpumgo Frontend)

Vite, React, TypeScript 기반의 스마트 약품 관리 시스템 프론트엔드 프로젝트입니다.

## 1. 프로젝트 구조 (Directory Structure)

```
frontend/src/
├── api/
│   └── temperature.ts         # 온도 관련 API 호출 함수 집합
├── components/
│   ├── common/
│   │   ├── figma/
│   │   ├── layout/            # MainLayout, StatusBar 등 공통 레이아웃
│   │   └── ui/                # button, dialog 등 재사용 UI 컴포넌트 (shadcn/ui)
│   └── features/
│       ├── auth/              # 인증 (로그인/태깅)
│       ├── dispensing/        # 약품 불출 (조제)
│       ├── disposal/          # 약품 폐기
│       ├── expiry/            # 유효기한 관리
│       ├── handover/          # 인수인계
│       ├── home/              # 메인 홈 화면
│       ├── inventory/         # 재고 관리
│       ├── management/        # 시스템 관리 (관리자, 로그 등)
│       ├── receiving/         # 약품 입고
│       └── temperature/       # 온도 관리
├── guidelines/
│   └── Guidelines.md
├── providers/
│   ├── AuthProvider.tsx       # 전역 인증 상태 관리
│   └── Router.tsx             # 전체 화면 라우팅 관리
├── styles/
│   └── globals.css            # 전역 CSS 스타일
├── App.tsx                    # 최상위 애플리케이션 컴포넌트
├── main.tsx                   # 애플리케이션 진입점 (Entry Point)
└── vite-env.d.ts              # Vite 타입 정의
```

## 2. 핵심 로직 및 프로바이더 (Core Logic & Providers)

### `main.tsx`
- **역할**: 애플리케이션의 최상위 진입점입니다.
- **기능**: `App` 컴포넌트를 렌더링하고 DOM에 마운트합니다.

### `App.tsx`
- **역할**: 애플리케이션의 루트 컴포넌트입니다.
- **기능**: 모든 하위 컴포넌트에 필요한 전역 프로바이더(`AuthProvider`, `Router`)를 설정합니다.

### `providers/AuthProvider.tsx`
- **역할**: 사용자 인증 상태를 전역으로 관리하는 컨텍스트(Context)입니다.
- **주요 기능**:
  - `isTagged`, `currentUser`: 현재 로그인(태깅) 상태와 사용자 정보를 저장합니다.
  - `login`, `logout`: 로그인/로그아웃 액션을 처리합니다.
  - `justLoggedOut` 플래그: 로그아웃 직후 발생하는 자동 재로그인 루프를 방지하는 상태 플래그를 관리합니다.
  - 백엔드와 통신하여 `untag` API를 호출합니다.

### `providers/Router.tsx`
- **역할**: `react-router-dom`을 사용하여 애플리케이션의 전체 페이지 라우팅을 정의합니다.
- **주요 기능**:
  - URL 경로에 따라 적절한 화면(`Screen`) 컴포넌트를 렌더링합니다.
  - 예: `/`, `/login`, `/dispensing` 등의 경로와 컴포넌트를 매핑합니다.
  - `MainLayout`을 통해 인증이 필요한 페이지들의 공통 레이아웃을 적용합니다.

## 3. API 연동 (API Integration)

### `api/temperature.ts`
- **역할**: 온도 관련 백엔드 API와의 통신을 중앙에서 관리하는 모듈입니다.
- **주요 기능**:
  - `TemperatureLatest`, `TemperatureTrend`, `TemperatureEvents` 등 백엔드 응답에 맞는 TypeScript 타입을 정의합니다.
  - `fetchLatestTemperature()`: 최신 온도 정보를 가져옵니다. (`GET /temperature/latest`)
  - `fetchTemperatureTrend()`: 시간대별 온도 추이 데이터를 가져옵니다. (`GET /temperature/trend`)
  - `fetchTemperatureEvents()`: 온도 이상 이벤트 목록을 가져옵니다. (`GET /temperature/events`)

## 4. 컴포넌트 상세 설명 (Component Breakdown)

### `common` (공통 컴포넌트)
- **`layout/`**: `MainLayout`, `StatusBar` 등 여러 페이지에서 공통적으로 사용되는 레이아웃 컴포넌트들이 위치합니다.
  - **`MainLayout.tsx`**: 상단 `StatusBar`와 메인 컨텐츠 영역을 포함하는 핵심 레이아웃입니다. 주기적으로 `fetchLatestTemperature` API를 호출하여 `StatusBar`에 실시간 온도를 표시합니다.
  - **`StatusBar.tsx`**: 현재 근무자, 시스템 상태, 실시간 온도를 표시하는 상단 바입니다.
- **`ui/`**: `button`, `alert-dialog` 등 `shadcn/ui` 기반의 재사용 가능한 UI 컴포넌트들이 위치합니다.

### `features` (기능별 컴포넌트)

#### `auth` (인증)
- **`CardTaggingScreen.tsx`**:
  - **역할**: 로그인(카드 태깅) 화면입니다.
  - **기능**:
    - SSE(`Server-Sent Events`)를 통해 실시간으로 사용자 태깅 이벤트를 수신합니다.
    - 화면 진입 시 API를 호출하여 현재 온도 및 이벤트 현황을 요약하여 보여줍니다.
  - **연결**: `AuthProvider`의 `login` 함수를 호출하여 로그인 상태를 업데이트합니다.
  - **API 호출**: `fetchLatestTemperature`, `fetchTemperatureEvents`

#### `home` (홈)
- **`HomeScreen.tsx`**:
  - **역할**: 로그인 후 가장 먼저 보게 되는 메인 화면입니다.
  - **기능**:
    - 입고, 불출, 재고조사 등 주요 기능으로 이동하는 바로가기 버튼들을 제공합니다.
    - '현재 상태 보기' 패널을 열면 `StatusSummary` 컴포넌트를 통해 시스템 현황을 보여줍니다.
    - 패널이 열릴 때 `fetchTemperatureEvents` API를 호출하여 데이터를 `StatusSummary`에 전달합니다.
  - **API 호출**: `fetchTemperatureEvents`

#### `dispensing` & `receiving` (불출 & 입고)
- **`DispensingScreen.tsx`**, **`ReceivingScanScreen.tsx`**:
  - **역할**: 약품 불출 및 입고 작업을 처리하는 화면입니다.
  - **기능**:
    - 스캔된 약품 목록을 관리하고 상태를 표시합니다.
    - 작업 중 뒤로가기를 시도할 경우, 데이터 유실을 방지하기 위해 커스텀 모달(`AlertDialog`)을 띄웁니다.

#### `handover` (인수인계)
- **`HandoverScreen.tsx`**:
  - **역할**: 인수인계 내역을 조회하고 새로운 인수인계를 시작하는 화면입니다.
  - **기능**: 현재 로그인된 사용자를 '인계자'로 표시하고, '인수인계 시작' 버튼을 통해 `HandoverChangeScreen`으로 이동합니다.
- **`HandoverChangeScreen.tsx`**:
  - **역할**: 인수인계의 상세 절차(음성 메모, 전수 조사, 인계/인수자 태깅)를 단계별로 진행하는 화면입니다.

#### `temperature` (온도)
- **`TemperatureDashboardScreen.tsx`**:
  - **역할**: 온도 데이터를 상세하게 모니터링하는 대시보드입니다.
  - **기능**:
    - 현재 온도, 통계(최고/최저), 시간별(24h/7d) 추이 그래프, 이상 이벤트 목록을 시각화하여 보여줍니다.
    - 화면 진입 시 모든 관련 데이터를 API를 통해 가져옵니다.
  - **API 호출**: `fetchLatestTemperature`, `fetchTemperatureTrend`, `fetchTemperatureEvents`
- **`TemperatureAlertDetailScreen.tsx`**:
  - **역할**: 특정 온도 이상 이벤트에 대한 조치 내역을 상세히 보거나 기록하는 화면입니다.

#### `management` (관리)
- **`StatusSummary.tsx`**:
  - **역할**: 현재 시스템의 위험/주의사항(온도 이상 건수, 미조치 건수 등)을 요약하여 보여주는 컴포넌트입니다.
  - **연결**: `HomeScreen`에 포함되어 사용됩니다.
- **`AdminScreen.tsx`, `LogViewerScreen.tsx`**:
  - **역할**: 시스템 관리자 기능 및 로그 조회를 위한 화면입니다.