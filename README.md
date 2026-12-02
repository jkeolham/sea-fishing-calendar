# 바다낚시 조석달력 (Sea Fishing Tide Calendar)

전국 주요 바다낚시 출조항 28곳의 2025~2030년 조석·물때·조류 세기·어종별 금어기 및 물때 적합도를 제공하는 100% 정적 빌드 웹 달력입니다.

## 주요 기능
- **월간 조석 달력 (네이비 톤)**: 양력/음력, 달 위상(월령), 서·남해식 물때(조금~14물), 월 내 상대 조류세기 게이지(%), 만조(`▲`)/간조(`▼`) 4타임 및 직전 대비 고저차
- **21종 어종 대시보드 & 필터**: 당월 금어기·금지체장 한눈에 확인, 어종 클릭 시 달력에 적합도(`◎ 최적` / `○ 좋음`) 및 금어기 경고 하이라이트
- **날짜 상세 패널**: 조석 4타임 상세, 당일 추천 어종 TOP, 금어기 주의 어종
- **부록 뷰**: 어종별 물때 매트릭스, 수산자원관리법 시행령 기준 금어기·금지체장 검색 일람표

## 데이터 생성 (Python)
```bash
cd generator
.venv/bin/python generate_data.py --start-year 2025 --end-year 2030 --out ../frontend/public/data
```

## 프론트엔드 실행 & 빌드
```bash
cd frontend
npm install
npm run dev
npm test
npm run build
```

## GitHub Pages 배포
`.github/workflows/deploy.yml`이 포함되어 있어 GitHub 저장소의 `Settings -> Pages -> Source: GitHub Actions` 설정 시 `main`/`master` 브랜치 푸시마다 자동 배포됩니다.
