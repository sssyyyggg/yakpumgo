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
                script {
                    // 1. 기존에 실행 중인 컨테이너가 있으면 삭제 (|| true로 에러 무시)
                    sh 'docker rm -f smart-fridge || true'
                    
                    // 2. 새 컨테이너 실행
                    // --name: 컨테이너 이름 (NPM이 이걸로 찾아감)
                    // --network npm: NPM과 같은 네트워크 사용 (중요!)
                    // --restart always: 서버 재부팅 시 자동 실행

                    // ✅ .env를 Jenkins Credentials에서 꺼내서 docker run에 주입
                    withCredentials([file(credentialsId: 'smart-fridge-backend-env', variable: 'ENVFILE')]) {
                        sh '''
                            docker run -d \
                            --name smart-fridge \
                            --network npm \
                            --restart always \
                            -e REDIS_HOST=smart-fridge-redis \
                            -e REDIS_PORT=6379 \
                            smart-fridge
                        '''
                    }
                }
            }
        }
    }
}