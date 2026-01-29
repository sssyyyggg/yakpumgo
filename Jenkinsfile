pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                // 깃허브에서 코드 가져오기 (젠킨스 설정에서 자동 처리되므로 생략 가능하나 명시적 확인용)
                checkout scm
            }
        }
        
        stage('Build Docker Image') {
            steps {
                // 도커 이미지 빌드 (이미지 이름: smart-fridge)
                sh 'docker build -t smart-fridge .'
            }
        }
        
        stage('Deploy') {
            steps {
                withCredentials([file(credentialsId: 'yakpumgo-backend-env', variable: 'ENVFILE')]) {
                sh '''
                    set -e
                    docker rm -f smart-fridge || true
                    docker run -d --name smart-fridge --restart always --network npm \
                    --env-file "$ENVFILE" \
                    -e REDIS_HOST=smart-fridge-redis \
                    -e REDIS_PORT=6379 \
                    smart-fridge:latest
                    docker logs --tail 30 smart-fridge
                '''
                }
            }
        }
    }
}