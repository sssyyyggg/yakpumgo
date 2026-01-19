# 1. 파이썬 3.12 슬림 버전 사용 (가볍고 빠름)
FROM python:3.12-slim

# 2. 작업 디렉토리 설정
WORKDIR /code

# 3. 의존성 파일 복사 및 설치
# (캐시 효율을 위해 requirements.txt만 먼저 복사)
COPY ./requirements.txt /code/requirements.txt
RUN pip install --no-cache-dir --upgrade -r /code/requirements.txt

# 4. 소스 코드 복사
COPY ./app /code/app

# 5. 실행 명령어 (Uvicorn)
# --host 0.0.0.0: 컨테이너 외부 접속 허용
# --port 8000: 내부 포트
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]