# Jetson 배포용 통합 브랜치 (deploy/jetson)

이 브랜치는 **Jetson Orin Nano 기반 냉장고 단말에 배포되는 서비스들을 통합 관리**하기 위한 브랜치입니다.
개별 기능 개발 브랜치(`agent`, `vision`)에서 구현된 기능을 **배포 관점에서 조합**합니다.

---

## 브랜치 역할

* **deploy/jetson**

  * Jetson 단말에 실제로 배포되는 기준 브랜치
  * Docker / docker-compose 기반 실행 환경 포함
  * 기능 개발은 진행하지 않음 (통합 및 배포 전용)

* **agent**

  * 음성 기반 AI Agent 서비스 개발 브랜치
  * STT/TTS, n8n 연동

* **vision**

  * 카메라 기반 바코드 인식 서비스 개발 브랜치
  * FastAPI + WebSocket 기반 실시간 인식 구조


## 디렉토리 구조

```
.
├─ agent/              # 음성 기반 AI Agent 서비스
│  ├─ Dockerfile
│  └─ ...
│
├─ vision/             # 바코드 인식 서비스
│  ├─ Dockerfile
│  └─ ...
│
├─ docker-compose.jetson.yml
├─ .env
└─ README.md
```

## 실행 환경

* Device: **Jetson Orin Nano**
* OS: Ubuntu (JetPack 6.2.4)
* Runtime: Docker + docker-compose
* Camera: Jetson에 직접 연결된 USB 카메라


## 서비스 구성

### agent 서비스

* 음성 입력(STT) → AI 처리 → 음성 출력(TTS)
* FastAPI 기반 REST API
* n8n 서버와 연동
* 향후 MCP / LangChain 기반 커스텀 Agent 확장 고려

### vision 서비스

* 카메라 영상 기반 GS1 바코드 인식
* FastAPI + WebSocket
* 인식 시작/중지 제어 및 중복 제거 처리
* Jetson 로컬 카메라 직접 접근



## 배포 방법

### 1. 환경 변수 설정

```bash
cp .env.template .env
```

필요한 API 키 및 환경 변수를 `.env`에 설정합니다.


### 2. 서비스 빌드 및 실행

```bash
docker-compose -f docker-compose.yml up -d --build
```

특정 서비스만 재배포하려면:

```bash
docker-compose -f docker-compose.yml up -d --build vision
```

## 주의 사항

* 본 브랜치는 **배포 및 통합 목적**으로만 사용합니다.
* 기능 개발 및 실험은 반드시 각 기능 브랜치에서 진행합니다.
* deploy/jetson 브랜치에서 직접 기능 구현은 지양합니다.
* 충돌 해결 및 환경 설정 변경은 deploy/jetson에서만 수행합니다.
