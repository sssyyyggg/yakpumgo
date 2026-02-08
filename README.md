# Smart Fridge Backend (FastAPI)

스마트 냉장고 백엔드 서비스입니다. 도메인 분리형 구조로 구성되어 있으며, 재고/온도/입출고/폐기/보고서/세션/알림 등의 기능을 제공합니다.

## 실행 요약

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## 요구 사항

Python 3.12+
PostgreSQL (필수)
Redis (선택, 권장)

## 환경 변수

`.env`는 `app/main.py`에서 `python-dotenv`로 로딩됩니다. `DATABASE_URL`이 비어 있으면 앱이 시작 단계에서 바로 예외를 발생시킵니다.

`.env.example`을 복사해 사용하세요.

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DBNAME
DB_SCHEMA=ypg_db_dev

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_DB=0
REDIS_PASSWORD=
REDIS_CONNECT_TIMEOUT=1.0
REDIS_SOCKET_TIMEOUT=1.0

GMS_STT_URL=https://gms.ssafy.io/gmsapi/api.openai.com/v1/audio/transcriptions
GMS_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxx
```

환경 변수 설명

| Key | 필수 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `DATABASE_URL` | 예 | 없음 | SQLAlchemy 연결 문자열. 없으면 앱 시작 실패. |
| `DB_SCHEMA` | 아니오 | `ypg_db_dev` | DB 스키마. `get_db()`에서 `search_path`에 사용. |
| `REDIS_HOST` | 아니오 | `localhost` | Redis 호스트 |
| `REDIS_PORT` | 아니오 | `6379` | Redis 포트 |
| `REDIS_DB` | 아니오 | `0` | Redis DB 번호 |
| `REDIS_PASSWORD` | 아니오 | 없음 | Redis 패스워드 |
| `REDIS_CONNECT_TIMEOUT` | 아니오 | `1.0` | Redis 연결 타임아웃(초) |
| `REDIS_SOCKET_TIMEOUT` | 아니오 | `1.0` | Redis 소켓 타임아웃(초) |
| `GMS_STT_URL` | 아니오 | 없음 | STT 외부 API 엔드포인트 |
| `GMS_API_KEY` | 아니오 | 없음 | STT 외부 API 키 |

## 로컬 실행

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API 문서

`/docs` (리버스 프록시에서 `/backend`로 마운트하는 경우 `/backend/docs`)

헬스 체크

`GET /health`

## Redis (선택)

Redis는 온도 최신값 캐시, SSE 일부 기능 등에 사용됩니다. 연결 실패 시 해당 기능만 503을 반환합니다.

```bash
docker compose -f docker-compose.redis.yml up -d
```

## 디렉토리 개요

| 경로 | 설명 |
| --- | --- |
| `app/main.py` | FastAPI 앱 시작점. CORS, 라우터 등록, Redis 라이프사이클, `/health`. |
| `app/core/` | 공통 설정/DB/Redis/SSE 유틸. `config.py`, `db.py`, `redis.py`, `sse_broker.py`, `schemas.py`. |
| `app/api/` | API 라우트 모듈. 현재 `routes/sse.py`, `routes/stt.py`를 `app.main`에서 직접 등록. `routes/fridge.py`는 별도 APIRouter 정의만 존재. |
| `app/domains/` | 도메인 단위 모듈 집합. 각 도메인은 `router.py`, `service.py`, `repository.py`, `schemas.py` 중심 구조. |
| `app/assets/fonts/` | PDF 보고서 생성용 한글 폰트. |
| `fonts/` | 추가 폰트 리소스(프로젝트 자산). |
| `Dockerfile` | 컨테이너 빌드 정의(uvicorn 실행). |
| `docker-compose.redis.yml` | 로컬 Redis 실행용 컴포즈 파일. |
| `requirements.txt` | 파이썬 의존성 목록. |
| `Jenkinsfile` | CI 파이프라인 정의. |

## 도메인별 기능 요약

| 경로 | 요약 |
| --- | --- |
| `app/domains/admin/` | 관리자 로그 요약/조회, 정책(policies) 조회 및 생성. |
| `app/domains/alerts/` | 온도 이상 알림 이벤트 시작, 미해결 알림 조회, SSE 발행. |
| `app/domains/dev_redis/` | 개발용 Redis 진단/조작 API(`ping`, `set/get/keys/flush`). |
| `app/domains/discard/` | 폐기(Discard) 검증/커밋/이력 조회. |
| `app/domains/handover/` | 인수인계 스캔 검증, 확정, 감사 리컨실, 목록/상세 조회. |
| `app/domains/inbound/` | 입고(Inbound) 검증/커밋/이력 조회. |
| `app/domains/inventory/` | 재고 리스트/상세/실사 커밋/타임라인/중복 체크/만료 개수. |
| `app/domains/logs/` | 기간/모드 기반 로그 리스트 조회. |
| `app/domains/medi/` | 바코드 기반 약품 마스터 조회. |
| `app/domains/outbound/` | 출고(Outbound) 검증/커밋/이력 조회. |
| `app/domains/report/` | XLSX/PDF 보고서 내보내기(재고/유효기간/온도/마약류/인수인계/활동). |
| `app/domains/sessions/` | 세션 시작/종료/이력 조회(업무 모드 기반). |
| `app/domains/temperature/` | 온도 로그/이벤트/조치, 장치 수신, 최신/트렌드 조회, Redis 캐시. |
| `app/domains/user/` | 사용자 상태/책임자 조회, 카드 태깅/해제 이벤트(SSE). |

## 주요 라우트 prefix

`/temperature`, `/inventory`, `/inbound`, `/outbound`, `/discard`, `/handover`, `/sessions`, `/logs`, `/medi`, `/alert`, `/admin/*`, `/reports`, `/user`, `/sse`, `/stt`
