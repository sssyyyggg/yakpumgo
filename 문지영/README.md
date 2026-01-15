# 2주차 기획 주간 개인 활동 기록

### 26.01.12(월)
#### 스마트 냉장고의 식품 인식/관리 기능 사례 탐색
  - 주로 식품 **객체인식 + OCR** 기반 라벨 인식 기반으로 돌아 감
  - 반찬통의 경우 **라벨지**를 관리 및 인식이 용이하게 붙이도록 가이드하기도 함
  - **정확히 확인할 수 없는 물체**의 경우 임의로 명칭을 붙인 후 **사용자에게 수정 요청**을 하기도 함
#### 식품 객체인식을 위한 데이터셋 탐색

- AI Hub 음식 및 상품 데이터셋 정리
    
    | 데이터셋명 | 링크 | 데이터셋 소개 | 규모 | 카테고리 구성                                        |
    | --- | --- | --- | --- |------------------------------------------------|
    | **상품 이미지** | [🔗](https://aihub.or.kr/aihubdata/data/view.do?currMenu=115&topMenu=100&aihubDataSe=data&dataSetSn=64) | 10,000종 이상의 다양한 상업 상품 이미지 데이터 | 총 144만 장 | 과자, 디저트, 면류, 간편식, 소스, 유제품, 음료, 주류, 커피/차, 통조림 등 |
    | **건강관리를 위한 음식 이미지** | [🔗](https://aihub.or.kr/aihubdata/data/view.do?pageIndex=2&currMenu=115&topMenu=100&srchOptnCnd=OPTNCND001&searchKeyword=%EC%8B%9D%ED%92%88&srchDetailCnd=DETAILCND001&srchOrder=ORDER001&srchPagePer=20&aihubDataSe=data&dataSetSn=242) | 당뇨병 환자 식단 관리를 위한 주재료, 칼로리 및 영양정보 포함 데이터 | 총 300만 장 (500여 종) | 밥, 국, 찌개, 나물, 조림, 죽, 구이, 면, 빵, 과자, 과일, 채소 등    |
    | **당뇨관리 앱 활용 및 환류** | [🔗](https://aihub.or.kr/aihubdata/data/view.do?pageIndex=1&currMenu=115&topMenu=100&srchOptnCnd=OPTNCND001&searchKeyword=%EC%8B%9D%ED%92%88&srchDetailCnd=DETAILCND001&srchOrder=ORDER001&srchPagePer=20&aihubDataSe=data&dataSetSn=71392) | 앱을 통해 수집된 실제 음식 이미지와 혈당 측정치의 결합 데이터 | 총 50만 장(200여 종) | 빵/과자, 구이, 절임, 과일류, 밥, 국, 죽, 찌개 등               |

- AI Hub 데이터셋 **활용안 고민**:
    - 각 데이터셋에서 냉장/냉동 보관이 필요한 음식 카테고리를 추출
    - 영양 정보 라벨이 존재하지 않는 데이터는 `식품영양성분DB` [(🔗)](https://various.foodsafetykorea.go.kr/nutrient/)를 연동해 영양정보 라벨링 추가

### 26.01.13(화)
#### Jetson Nano Orin HW 스펙 확인
    - GPU: NVIDIA Ampere architecture 1,024 CUDA Cores + 32 Tensor Cores
    - CPU: 6-core Arm Cortex-A78AE v8.2
    - RAM: LPDDR5 4/8GB
    - 성능: 최대 67 TOPS (*RAM 8GB 기준)
    - 전력 소비: 7~25W


#### 아이디어 보충
    - 사회공헌/복지사업 영역의 '공유 냉장고' 개념을 기반으로 한 아이디어 고민
    - 

### 26.01.14(수)
#### Jetson Orin Nano 기반 객체 인식 환경 구축 및 테스트
    - YOLOv8 모델 구동 테스트: Jetson Orin Nano 보드에서 YOLOv8n(Nano) 모델의 정상 동작 및 실시간 추론 성능 확인 완료.
    - 환경 구축 표준화: Docker Compose를 활용해 GPU 가속, USB 웹캠 연동, GUI 출력이 포함된 컨테이너 환경을 구성하여 개발 환경의 재현성 및 유지보수성 확보.

### 26.01.15(목)
#### 파편화된 논의 내역 문서화 및 아카이빙
* **미팅 피드백 정리**: 현직 간호사 및 컨설턴트 미팅 내용 문서화
* **현업 배경조사 자료 정리**:
    * 의약품 관리 지침 및 약품 관리 정보 자료화
    * 사진 자료 구글 드라이브 백업 완료

#### Jira 사용법 학습 및 가이드라인
##### _1. 이슈 유형 (Issue Types)_
| 유형 | 설명 | 주요 사용처 |
| :--- | :--- | :--- |
| **스토리** | 사용자 관점의 기능 단위 | 유저 스토리, 시나리오 기반 인터랙션 구현 |
| **작업(Task)** | 사용자 비노출 작업 | 서버 작업, 리팩토링, 일반 팀 일정 |
| **버그** | 결함 사항 | 기능 오류 및 수정 사항 관리 |
| **에픽(Epic)** | 큰 규모의 작업 묶음 | 여러 스토리를 포함하는 거대 프로젝트 흐름 |

##### _2. 주요 속성 및 관리 항목_
* **컴포넌트 (Components)**: 
    * `BE`, `FE`, `UX`, `인프라` 등 카테고리별 분류
    * 컴포넌트 리드 지정 시 담당자 **자동 할당** 가능
* **보고자 (Reporter)**: 이슈 생성자 또는 버그 제보자
* **레이블 (Labels)**: 태그 기능 (#태그)
* **릴리즈 (Releases)**: 배포 버전별 이슈 매핑
* **스토리 포인트 (Story Points)**: 작업 난이도 수치화 (리소스 분배용)

##### _3. JQL (Jira Query Language) 활용_
* **필터링**: 조건 검색을 통해 원하는 이슈만 선별 (예: 내게 할당된 미완료 이슈)
* **대시보드**: 필터를 활용하여 프로젝트 현황판 구성 가능


### 26.01.16(금)
추가 예정
