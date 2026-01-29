# 1. Base Image: Python 3.10 Slim
FROM python:3.10-slim

# 2. 작업 디렉토리 설정
WORKDIR /app

# 3. 시스템 패키지 설치 (ffmpeg 필수)
# apt-get update 후 설치하고, 캐시를 지워서 이미지 크기를 줄입니다.
RUN apt-get update && apt-get install -y \
    ffmpeg \
    gcc \
    python3-dev \
    build-essential \
    portaudio19-dev \
    && rm -rf /var/lib/apt/lists/*

# 4. 의존성 파일 복사 및 설치
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 5. 소스 코드 복사
# .dockerignore에 정의된 파일은 제외하고 복사됩니다.
COPY .. .

# 6. 서버 실행 (Uvicorn)
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]