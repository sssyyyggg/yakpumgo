# --- 1단계: React 앱 빌드 ---
# node:20-alpine 이미지를 사용하여 빌드 환경을 구성합니다. 'AS builder'는 이 단계를 'builder'라고 부르겠다는 의미입니다.
FROM node:20-alpine AS builder

# 작업 디렉토리를 /app으로 설정합니다.
WORKDIR /app

# package.json과 package-lock.json을 먼저 복사하여 의존성을 설치합니다.
# 이렇게 하면 소스 코드가 변경되어도 의존성은 다시 설치하지 않아 효율적입니다.
COPY package*.json ./
RUN npm ci || npm install

# 나머지 모든 소스 코드를 복사합니다.
COPY . .

# React 앱을 빌드합니다. 결과물은 /app/dist 폴더에 생성됩니다.
RUN npm run build

# --- 2단계: Nginx 서버에 빌드 결과물 배포 ---
# 경량 Nginx 이미지를 최종 서버로 사용합니다.
FROM nginx:1.21-alpine

# 위 'builder' 단계에서 생성된 빌드 결과물(/app/dist)을
# Nginx의 기본 웹페이지 폴더(/usr/share/nginx/html)로 복사합니다.
COPY --from=builder /app/build /usr/share/nginx/html

# Nginx 설정을 위해 우리가 만든 nginx.conf 파일을 컨테이너 안으로 복사합니다.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 80번 포트를 외부에 노출합니다.
EXPOSE 80

# Nginx 서버를 실행합니다.
CMD ["nginx", "-g", "daemon off;"]