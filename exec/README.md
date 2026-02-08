# 포팅 메뉴얼
**작성자** : 안태리

약품고 서비스는 **하드웨어 + 웹 기술**을 결합한 시스템이다.  
실제 서비스 환경에서는 냉장고 내부에 설치된 **Jetson Orin 보드**와 **Raspberry Pi 5**에서 로컬 환경으로 동작한다.

본 문서는 하드웨어가 없는 **일반적인 개발·테스트 환경**에서도  
약품고 서비스를 확인할 수 있도록,

- 웹 프론트엔드
- 백엔드 API 서버
- 데이터베이스

를 로컬에서 실행하고,  
하드웨어와의 통신은 **HTTP 요청 기반으로 추상화**하여  
냉장고 키오스크 화면 및 주요 기능을 테스트하는 방법을 설명한다.

---

## 1. 빌드 및 실행 환경

- OS: `Windows` 또는 `Linux`
- Language / Runtime  
  - `Python 3.12`  
  - `Node.js 20.x (LTS)`  
  - `Docker`
- Framework / Server  
  - Frontend: `Vite`
  - Backend: `FastAPI`
  - jetson: `FastAPI`
- Database  
  - `PostgreSQL` (Docker 컨테이너 기반 실행)

---

## 2. 환경 변수

- 환경 변수는 **서비스 단위로 분리하여 관리**한다.
- 각 서비스는 개별 `.env` 파일을 사용한다.

  - Frontend  
    - 위치: `{root}/frontend/yackpumgo/frontend/.env`  
    - Vite 환경 변수는 `VITE_` prefix 사용

  - Backend  
    - 위치: `{root}/backend/.env`  
    - DB 연결 정보, 서버 설정 등 관리

  - Database  
    - 위치: `{root}/db/.env.db`
    - `docker-compose.yml` 또는 `.env`를 통해 `POSTGRES_*` 계열 설정

> 보안상 실제 값은 문서에 기재하지 않으며,<br>
> 각 폴더에 로컬 테스트용 `.env` 파일이 생성되어있다.

---

## 3. 배포 시 유의사항
- 이 문서에선 `bash` 명령어 기준으로 작성되어있다.
- 최초 실행 시 Docker 및 포트 사용 여부를 반드시 확인한다.
- 프론트엔드, 백엔드, DB는 **동시에 실행**되어야 정상 동작한다.
- 포트 충돌이 발생할 경우 `.env` 또는 `docker-compose` 설정을 수정한다.
- 하드웨어 연동 기능은 로컬 테스트 환경에서는 **모의 HTTP 요청**으로 대체된다.
- Frontend 의 경우 **테스트용 실행** 과 **배포용 빌드 후 실행** 두가지 방법으로 나뉜다.

---

## 4. DB 관련

- 데이터베이스는 Docker 컨테이너 기반으로 실행한다.
- 컨테이너 실행 시 기본 스키마가 자동 생성되도록 구성한다.
- ERD 및 테이블 구조는 프로젝트에서 정의한 스키마를 따른다.
- DB 접속 정보는 Backend의 `.env` 파일에서 관리한다.

---

## 5. 시연 시나리오

1. 로컬 환경에서 DB → Backend → Frontend 순서로 실행
2. 웹 브라우저를 통해 프론트엔드 접속
3. 냉장고 키오스크 화면 확인
4. 주요 기능(입고/출고/조회 등) 동작 시연

---
<br>

# 실행 메뉴얼
> 실행을 위해선 db -> backend -> jetson -> frontend 순으로 실행해야 한다.
## 1. db 실행하기
> 상세한 내용은 `{root}/db/HOWTORUN.md` 문서 참조

1. `docker` 프로그램 설치 및 실행
2. `{root}/db` 경로에서 터미널 실행
3. 아래 명령어로 DB 컨테이너 실행
```bash
docker compose -f docker-compose.db.yml up -d
```


## 2. Backend 실행
1. python 3.12 설치 및 설정
2. `{root}/backend` 경로에서 터미널 실행
3. 다음 명령어로 python 가상환경 생성 및 활성화
```bash
python -m venv venv
```
```bash
source venv/Scripts/activate    # linux source venv/bin/activate
```
4. 가상환경에 필요한 라이브러리 설치
```bash
pip install -r requirements.txt
```
5. Backend 서버 실행
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```


## 3. Jetson 서버 실행
> Jetson 에서는 `vision` 서버와 `agent` 서버를 별도로 실행한다.
> 현재 agent는 로컬로 테스트 해볼 수 없기 때문에 vision 서버 실행법만 작성한다.

### 3.1 vision 서버 실행
1. python 3.12 설치 및 설정
2. `{root}/jetson_ai/vision` 경로에서 터미널 실행
3. python 가상환경 생성 및 활성화
```bash
python -m venv venv
```
```bash
source venv/Scripts/activate # linux source venv/bin/activate
```
4. 가상환경에 필요한 라이브러리 설치
```bash
pip install -r requirements.txt
```
5. 서버 실행 (8001 포트)
```bash
uvicorn main:app --host 0.0.0.0 --port 8001
```



## 4. Frontend 실행
1. node.js 20.x (LTS) 설치
2. `{root}/frontend/yakpumgo/frontend` 경로에서 터미널 실행
3. 필요한 라이브러리 다운
```bash
npm i
```
4. 개발자 모드로 실행
```bash
npm run dev
```
---
<br>
<br>

# 시연 방법

> 시연 순서: **DB → Backend → Jetson(Vision) → Frontend 실행 후** 아래 절차대로 진행한다.

---

## 1. 키오스크 화면 접속

크롬 브라우저에서 접속

- Frontend (Vite dev)
  - `http://localhost:3000/`

> 만약 포트가 다르면, `npm run dev` 실행 후 터미널에 출력된 주소로 접속한다.

---

## 2. Swagger 접속 (Backend API 확인)

- Swagger (Backend)
  - `http://localhost:8000/docs`

여기서 API가 정상 동작하는지 확인할 수 있다.

---

## 시나리오: 카드 태깅(하드웨어 이벤트) 시뮬레이션

실제 하드웨어(임베디드) 대신 **HTTP 요청을 통해 카드 태깅 이벤트를 시뮬레이션**한다.  
이를 통해 키오스크 화면 및 사용자 상태 변화를 테스트할 수 있다.

### 1. 카드 태깅 요청 (로그인)

`http://localhost:8000/docs` 에서
**user/tag** api try it 으로 요청 전송 하거나,


아래 명령어를 실행하여 카드 태깅 이벤트를 백엔드로 전달한다.

```bash
curl -X POST "http://localhost:8000/backend/user/tag" \
  -H "Content-Type: application/json" \
  -d "{\"user_id\": 0}"
```

- `user_id` 는 DB `users`에 등록된 사용자 기준 (1, 2, 3 존재)
- ex: `2` -> "손지원"
- ! 주의 `user_id` = 0 은 없다. 