# 결제루틴 (정기결제 관리 웹앱)

## 실행 방법

1. 패키지 설치
```bash
npm install
```

2. 환경 변수 설정
```bash
cp .env.example .env
```
`.env` 파일을 열어 `DB_PASSWORD`와 `SESSION_SECRET`을 본인 환경에 맞게 수정합니다.

3. MySQL 데이터베이스 및 초기 데이터 생성
```bash
chcp 65001
mysql -u root -p --default-character-set=utf8mb4 < db/schema.sql
mysql -u root -p --default-character-set=utf8mb4 < db/seed.sql
```

4. 서버 실행
```bash
npm start
```
브라우저에서 `http://15.164.102.39:3000/` 접속 후 회원가입(첫 가입자는 자동으로 `admin` 권한 부여)하여 사용합니다.
