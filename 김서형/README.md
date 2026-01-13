# 2주차 기획 주간 개인 활동 기록

### 26.01.12(월)

#### **1차 기술 스택 회의 참여**
  - 기획 초안 아이디어 브레인 스토밍
  - 프로젝트 전반에 사용할 웹 기술 스택 논의 및 합의
  - `Python`, `FastAPI`, `React`, `TypeScript`, `Redis`, `MySQL` 기반 구조로 방향 설정

#### **웹 아키텍처 구조 정리**
  - FastAPI, Django 비교 분석 
  - Frontend / Backend / DB / Reverse Proxy(Nginx) 역할 구분
  - SPA 기반 서비스 구조와 API 중심 아키텍처 흐름 정리

#### **개발·배포 환경 리서치**
  - Conda 기반 로컬 개발 환경 관리 방식 조사
  - Docker / Docker Compose를 활용한 개발, 배포 환경 통일 전략 정리
  - Nginx를 활용한 정적 파일 서빙 및 API 프록시 구조 학습

#### **웹 렌더링 방식 비교 정리**
  - SPA(CSR)와 MPA(SSR)의 구조적 차이 분석
  - 네트워크 패킷 흐름 및 서버/클라이언트 역할 비교
  - 프로젝트에 SPA 구조가 적합한 이유 정리

### 26.01.13(화)

#### **기획 아이디어의 한계점 보안을 위한 아이디어 도출**
  - 기획 초안 아이디어 브레인 스토밍
  - 기존 기획 한계점으로 인한 극복 방법 모색, 문서화 
    [🔗](https://www.mfds.go.kr/index.do) 
    [🔗](https://go.drugbank.com/) 
    [🔗](https://www.health.kr/main.asp) 
    * 병원 / 약국을 위한 약품 보관 냉장고 
    * 현직자 자문을 통한 개선안 및 현 문제점 공유
    * 기획 회의를 통해 모색된 문제점 보완

#### **react + TypeScript 를 통한 webview ( hybrid App ) 구현 아키텍처 리서칭**
  ### Hybrid App 
    iOS/Android 네이티브 앱 안에 WebView를 띄우고 JavaScript ↔ Native Bridge로 기능을 연동하는 구조
      ```
      [ iOS / Android App ]
        ├─ Native UI / 권한 / 센서
        ├─ WebView
        │    └─ React / Vue / Web App
        └─ JS ↔ Native Bridge
      ```
  #### 핵심 특징
  - 앱스토어 배포 대상
  - 카메라, 푸시, 생체인증, 파일 접근 가능
  - 네이티브가 주인, 웹은 손님
  - 일반 사용자 대상 서비스에 최적

  ### Chromium 기반 키오스크
    **Chromium(Chrome 엔진)** 자체를 OS 레벨에서 **전체 화면/단일 앱 모드**로 실행 사실상 브라우저가 곧 프로그램
      ```
      [ OS (Linux / Windows / Android AOSP) ]
        └─ Chromium (Kiosk Mode)
              └─ Web App (React / Vue / Vanilla)
      ```
  #### 핵심 특징
  - 앱스토어 개념 없음
  - OS/브라우저 설정으로 탈출 불가
  - 키보드/마우스/터치/USB/시리얼 제어 가능
  - **브라우저가 주인, OS가 받쳐주는 구조**


### 26.01.14(수)
추가 예정

### 26.01.15(목)
추가 예정

### 26.01.16(금)
추가 예정
