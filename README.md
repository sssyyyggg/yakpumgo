# Smart Fridge FastAPI (Demo)

스마트 냉장고 하드웨어에서 HTTP로 들어오는 센서 값을 FastAPI가 수신하고,
받은 값을 터미널에 출력하는 최소 기능 데모입니다.

## 목표
- 냉장고 문 열림/닫힘 이벤트 수신
- 수신 값 터미널 출력
- 간단한 구조 + 본 프로젝트에 맞는 디렉토리 구성

## 디렉토리 구조
```
app/
  api/
    routes/
      fridge.py
    __init__.py
  __init__.py
  main.py
requirements.txt
```

## 환경 설정 (Python 3.12 + venv)
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## 실행
```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API
### 문 열림/닫힘 이벤트
```
POST /fridge/door
```

요청 예시:
```json
{
  "door_open": true,
  "timestamp": "2026-01-19T10:00:00Z",
  "source": "fridge-01"
}
```

응답 예시:
```json
{
  "received": true,
  "door_open": true
}
```

터미널 로그 예시:
```
[FRIDGE] door=OPEN ts=2026-01-19T10:00:00Z src=fridge-01
```
