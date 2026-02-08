## DB 로컬 실행 (테스트용)

약품고 프로젝트의 DB는 Docker 기반 PostgreSQL로 로컬에서 실행한다.  
아래 절차를 그대로 따르면 **스키마 + 초기 데이터까지 자동 적용**된다.

---

### 1. DB 실행
- os에 docker 설치 후 실행한다.
- 터미널을 `{root}/db` 에서 실행.
- 다음 명령어를 터미널에서 실행.

(db 설치 및 스키마 초기화)
```bash
docker compose -f docker-compose.db.yml down -v # 기존 컨테이너 내리는 코드
docker compose -f docker-compose.db.yml up -d
```
---
### 2. DB 접속
```bash
docker exec -it ypg-db psql -U ypg -d ypg_db
```
---
## 3. 스키마 확인
```bash
SET search_path TO ypg_db_dev;
\dt
```
---
## sample
**스키마 고정**
```sql
SET search_path TO ypg_db_dev;
```
**users 테이블 조회**
```sql
SELECT * FROM users;
```

---
⚠️ 주의사항

db/init/*.sql 파일은 DB 최초 생성 시에만 실행된다.

SQL을 수정한 경우 반드시 아래 명령으로 DB를 초기화해야 한다.

```bash
docker compose -f docker-compose.db.yml down -v
docker compose -f docker-compose.db.yml up -d
```