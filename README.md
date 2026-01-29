# Smart Fridge FastAPI

도메인 분리형 FastAPI 백엔드 예제입니다. `app/domains` 아래에 각 도메인별 라우터/서비스/스키마를 두는 구조이며,
도메인 은 현재 논의중이여서 온도와, 재고만 존재합니다.

## 디렉토리 구조
```
app/
  __init__.py
  main.py
  core/
    __init__.py
    config.py
    db.py
  domains/
    __init__.py
    inventory/
      __init__.py
      router.py
      schemas.py
      service.py
      crud.py
    temperature/
      __init__.py
      router.py
      schemas.py
      service.py
      crud.py
requirements.txt
```

## 실행 환경
- Python 3.12+
- FastAPI, SQLAlchemy ORM(Session)
- `.env` 파일 생성 필요 `.env.sample` 참고하여 postgre 값을 채워넣을것

## 설치
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## 실행
```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API
### 공통

### inventory


### temperature


## DB 설정
`app/core/config.py`에서 `DATABASE_URL` 환경변수를 읽습니다.
예시:
```
DATABASE_URL=postgresql+psycopg2://user:pass@localhost:5432/dbname
```
