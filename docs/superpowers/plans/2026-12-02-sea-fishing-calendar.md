# 바다낚시 최적화 조석 달력 (Sea Fishing Tide Calendar) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 전국 주요 출조항(28곳)의 2025~2030년 조석·물때·조류세기·음력·월령 및 21종 어종 금어기/적합도를 제공하는 100% 정적 빌드 기반 바다낚시 최적화 웹 달력을 구축한다.

**Architecture:** Python 데이터 생성기가 KHOA 조석예보 API(SQLite 캐시 포함)와 천문/음력/어종 로직을 결합해 `frontend/public/data/{port_id}/{YYYY-MM}.json` 정적 JSON 파일을 사전 생성한다. Vite + React + TypeScript SPA는 이 정적 JSON을 읽어 네이비 톤의 고밀도 월간 달력, 어종 필터 하이라이트, 날짜 상세 패널, 부록 뷰 2종을 렌더링하며 GitHub Pages(`*.github.io`)에 단독 배포된다.

**Tech Stack:** Python 3.14 (`korean-lunar-calendar`, `requests`, `sqlite3`, `pytest`), React 18+, TypeScript, Vite, Vitest, `@testing-library/react`, GitHub Actions (GitHub Pages)

**Spec:** [2026-12-02-sea-fishing-calendar-design.md](file:///home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/docs/superpowers/specs/2026-12-02-sea-fishing-calendar-design.md)

## Global Constraints
- 100% 정적 호스팅(GitHub Pages 단독 운영): 런타임 백엔드 서버 없이 정적 HTML/JS/CSS/JSON으로만 동작해야 한다.
- 지원 기간: 2025년 ~ 2030년 (6개년, 72개월).
- 지원 항구: 서해·남해·동해·제주 전국 주요 출조항 25~30곳 프리셋.
- 어종: 21종 기본 마스터(한치, 오징어, 무늬오징어, 갑오징어, 쭈꾸미, 문어, 낙지, 광어, 도다리, 가자미, 우럭, 노래미, 볼락, 붉바리, 농어, 참돔, 방어, 부시리, 삼치, 갈치, 꽃게).
- 비주얼 톤: 깊은 해양 네이비(`#0B192C` ~ `#132642`) 헤더/대시보드 + 고가독성 화이트/슬레이트 캘린더 셀.
- 배포/최종 커밋 전 글로벌 규칙 6번에 따라 감사 세션(`0627caa5-1a0c-43ec-a254-75f5a7e4576b`) 사전 코드 리뷰를 거친다.

## Review Focus
1. **월 경계 고저차(`▲/▼`) 누락**: 매월 1일 첫 조석의 직전 대비 고저차 계산 시 전월 말일 마지막 조석 데이터가 누락되어 `null` 또는 잘못된 값이 나오는 문제 → Task 4 테스트에서 검증.
2. **연도 걸침 금어기 판별 (예: 도다리 12/1~1/31)**: `start_mmdd > end_mmdd` 조건에서 금어기 활성 여부 및 시작/해제 뱃지가 누락되는 문제 → Task 1 및 Task 4 테스트에서 검증.
3. **일 조석 3회 이하 날짜의 조류세기(%) 계산**: 자정 경계로 하루 만/간조가 2~3회만 있는 날 `max - min` 계산 오류 또는 월 전체 조위차가 0일 때 ZeroDivisionError → Task 4 테스트에서 검증.
4. **지원 범위 밖 연/월 이동 및 JSON 로드 실패**: 2025년 이전/2030년 이후 이동 시네비게이션 비활성화 및 네트워크 오류 시 재시도 UI → Task 5 테스트에서 검증.
5. **GitHub Pages 서브패스(`/repo-name/`) 정적 에셋 경로 깨짐**: 루트 절대경로(`/data/...`) 사용 시 서브패스 배포에서 404 발생 → `import.meta.env.BASE_URL` 기반 경로 생성 및 Task 5 테스트에서 검증.

---

### Task 1: Python 생성기 환경 설정 및 마스터 데이터 (`ports.py`, `species.py`)

**Files:**
- Create: `generator/pyproject.toml`
- Create: `generator/data/__init__.py`
- Create: `generator/data/ports.py`
- Create: `generator/data/species.py`
- Test: `generator/tests/test_master_data.py`

**Interfaces:**
- Produces:
  - `PORTS: list[PortConfig]` (`id`, `name`, `region`, `khoa_obs_code`, `lat`, `lon`)
  - `SPECIES: list[SpeciesConfig]` (`id`, `name`, `category`, `closed_seasons`, `min_size`, `tide_suitability`, `best_time_hint`)
  - `is_closed_on(species: SpeciesConfig, month: int, day: int) -> bool`

- [ ] **Step 1: 프로젝트 venv 및 테스트 실패 작성**

```bash
cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar
python3 -m venv generator/.venv
generator/.venv/bin/pip install pytest korean-lunar-calendar requests
```

`generator/tests/test_master_data.py` 작성:
```python
from data.ports import PORTS
from data.species import SPECIES, is_closed_on, TIDE_KEYS


def test_ports_count_and_uniqueness():
    assert 25 <= len(PORTS) <= 30
    ids = [p["id"] for p in PORTS]
    assert len(ids) == len(set(ids))
    regions = {p["region"] for p in PORTS}
    assert regions == {"서해권", "남해권", "동해권", "제주권"}


def test_species_21_and_tide_keys():
    assert len(SPECIES) == 21
    for sp in SPECIES:
        assert set(sp["tide_suitability"].keys()) == set(TIDE_KEYS)
        assert all(v in ("◎", "○", "△") for v in sp["tide_suitability"].values())


def test_cross_year_closed_season_dodari():
    dodari = next(s for s in SPECIES if s["id"] == "dodari")
    assert is_closed_on(dodari, 12, 1) is True
    assert is_closed_on(dodari, 1, 15) is True
    assert is_closed_on(dodari, 1, 31) is True
    assert is_closed_on(dodari, 2, 1) is False
    assert is_closed_on(dodari, 11, 30) is False
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest tests/test_master_data.py -v`
Expected: FAIL (`ModuleNotFoundError: No module named 'data'`)

- [ ] **Step 3: `pyproject.toml`, `ports.py`, `species.py` 최소 구현**

`generator/pyproject.toml` 생성:
```toml
[project]
name = "sea-fishing-generator"
version = "0.1.0"
requires-python = ">=3.11"

[tool.pytest.ini_options]
pythonpath = ["."]
```

`generator/data/ports.py` 생성 (28개 주요 출조항 정의: 인천 연안부두, 영흥도, 대부도 탄도, 안면도 영목, 태안 신진도, 보령 대천항, 보령 오천항, 서천 홍원항, 군산 비응항, 부안 격포, 목포, 진도, 완도, 고흥 녹동, 여수 화태도, 여수 국동, 남해 미조, 사천 삼천포, 통영, 거제 지세포, 창원 진해, 부산 가덕, 울산 방어진, 포항 구룡포, 울진 후포, 삼척, 강릉 주문진, 속초, 제주항, 서귀포 중 28개 선별 + KHOA 관측소 코드 매핑).

`generator/data/species.py` 생성 (21종 어종 마스터 + `TIDE_KEYS = ["jogeum", "musi", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"]` + `is_closed_on()` 구현):
```python
def is_closed_on(species: dict, month: int, day: int) -> bool:
    mmdd = month * 100 + day
    for cs in species["closed_seasons"]:
        start = cs["start_mm"] * 100 + cs["start_dd"]
        end = cs["end_mm"] * 100 + cs["end_dd"]
        if start <= end:
            if start <= mmdd <= end:
                return True
        else:
            # 연도 걸침 (예: 12/1 ~ 1/31)
            if mmdd >= start or mmdd <= end:
                return True
    return False
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest tests/test_master_data.py -v`
Expected: PASS (3 passed)

- [ ] **Step 5: 커밋**

```bash
git add generator/pyproject.toml generator/data generator/tests/test_master_data.py
git commit -m "feat(generator): add 28 ports and 21 species master data"
```

---

### Task 2: KHOA 조석예보 클라이언트 및 SQLite 캐시 (`khoa_client.py`)

**Files:**
- Create: `generator/services/__init__.py`
- Create: `generator/services/khoa_client.py`
- Test: `generator/tests/test_khoa_client.py`

**Interfaces:**
- Produces:
  - `TideEvent = TypedDict("TideEvent", {"datetime": str, "time": str, "type": Literal["high", "low"], "level_cm": int})`
  - `KhoaTideClient(api_key: str, db_path: str)`
  - `KhoaTideClient.get_day_tides(obs_code: str, date_str: str) -> list[TideEvent]`

- [ ] **Step 1: 실패 테스트 작성 (`test_khoa_client.py`)**

```python
from unittest.mock import MagicMock
from services.khoa_client import KhoaTideClient, parse_khoa_tide_items


def test_parse_khoa_tide_items():
    raw_items = [
        {"tph_time": "2027-06-16 01:13:00", "hl_code": "저조", "tph_level": "92"},
        {"tph_time": "2027-06-16 06:59:00", "hl_code": "고조", "tph_level": "211"},
    ]
    parsed = parse_khoa_tide_items(raw_items)
    assert parsed == [
        {"datetime": "2027-06-16 01:13", "time": "01:13", "type": "low", "level_cm": 92},
        {"datetime": "2027-06-16 06:59", "time": "06:59", "type": "high", "level_cm": 211},
    ]


def test_sqlite_cache_avoids_duplicate_fetch(tmp_path):
    db = tmp_path / "cache.db"
    fetcher = MagicMock(return_value=[
        {"datetime": "2027-06-16 01:13", "time": "01:13", "type": "low", "level_cm": 92}
    ])
    client = KhoaTideClient(api_key="dummy", db_path=str(db), fetcher=fetcher)
    first = client.get_day_tides("DT_0017", "2027-06-16")
    second = client.get_day_tides("DT_0017", "2027-06-16")
    assert first == second
    assert fetcher.call_count == 1
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest tests/test_khoa_client.py -v`
Expected: FAIL

- [ ] **Step 3: `khoa_client.py` 구현**
  - 구현 시 실제 KHOA 조석예보(고·저조) API 엔드포인트를 확인·연동하고, 3회 지수 백오프 재시도 및 SQLite `tide_cache(obs_code, date_str, payload_json)` 테이블을 구성한다.

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest tests/test_khoa_client.py -v`
Expected: PASS

- [ ] **Step 5: 커밋**

```bash
git add generator/services/khoa_client.py generator/tests/test_khoa_client.py
git commit -m "feat(generator): add KHOA tide client with SQLite cache"
```

---

### Task 3: 천문·음력·물때·절기·공휴일 계산기 (`astro.py`)

**Files:**
- Create: `generator/services/astro.py`
- Test: `generator/tests/test_astro.py`

**Interfaces:**
- Produces:
  - `get_lunar_info(year: int, month: int, day: int) -> dict` (`lunar`: `"5.12"`, `lunar_day`: `12`, `tide_name`: `"4물"`, `tide_key`: `"4"`)
  - `get_moon_phase(year: int, month: int, day: int) -> float` (`0.0` ~ `1.0`)
  - `get_holidays(year: int, month: int, day: int) -> list[str]` (2025~2030 공휴일 및 주요 절기)

- [ ] **Step 1: 실패 테스트 작성 (`test_astro.py`)**

```python
from services.astro import get_lunar_info, get_moon_phase, get_holidays


def test_lunar_and_tide_mapping():
    # 2027-06-16 -> 음력 5월 12일 -> 4물
    info = get_lunar_info(2027, 6, 16)
    assert info["lunar"] == "5.12"
    assert info["tide_name"] == "4물"
    assert info["tide_key"] == "4"

    # 음력 7일/22일 -> 조금, 8일/23일 -> 무시, 1일/16일 -> 8물
    assert get_lunar_info(2027, 6, 12)["tide_key"] == "jogeum"  # 음 5.8? 실제 음력 검증 후 날짜 맞춤
    assert 0.0 <= get_moon_phase(2027, 6, 16) <= 1.0


def test_holidays_2025_2030():
    assert "현충일" in get_holidays(2027, 6, 6)
    assert "개천절" in get_holidays(2026, 10, 3)
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest tests/test_astro.py -v`
Expected: FAIL

- [ ] **Step 3: `astro.py` 구현**
  - `KoreanLunarCalendar`로 양력→음력 변환, 음력 일자 기반 15일 주기(`7/22=조금`, `8/23=무시`, `9/24=1물`...`1/16=8물`) 매핑, 2025~2030 양력/음력 공휴일(설날·추석·부처님오신날 포함) 및 24절기 테이블 구현, 달 위상 계산 구현.

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest tests/test_astro.py -v`
Expected: PASS

- [ ] **Step 5: 커밋**

```bash
git add generator/services/astro.py generator/tests/test_astro.py
git commit -m "feat(generator): add lunar, tide name, moon phase, and holiday calculator"
```

---

### Task 4: 조석 고저차(`▲/▼`) · 조류세기(%) · 정적 JSON 빌더 (`tide_calc.py`, `generate_data.py`)

**Files:**
- Create: `generator/services/tide_calc.py`
- Create: `generator/generate_data.py`
- Test: `generator/tests/test_tide_calc.py`

**Interfaces:**
- Consumes: `PORTS`, `SPECIES`, `is_closed_on`, `KhoaTideClient`, `get_lunar_info`, `get_moon_phase`, `get_holidays`
- Produces: `build_month_json(port: dict, year: int, month: int, prev_last_tide: dict | None, month_tides: dict[str, list[dict]]) -> dict`

- [ ] **Step 1: 실패 테스트 작성 (`test_tide_calc.py`)**

```python
from services.tide_calc import compute_tide_diffs, compute_current_percentages, build_closed_events


def test_first_day_diff_uses_prev_month_last_tide():
    prev_last = {"datetime": "2027-05-31 22:00", "time": "22:00", "type": "high", "level_cm": 250}
    day1 = [
        {"datetime": "2027-06-01 03:30", "time": "03:30", "type": "low", "level_cm": 80},
        {"datetime": "2027-06-01 09:40", "time": "09:40", "type": "high", "level_cm": 230},
    ]
    res = compute_tide_diffs(day1, prev_last)
    assert res[0]["diff_cm"] == -170
    assert res[1]["diff_cm"] == 150


def test_current_percentages_handles_single_tide_and_zero_spread():
    ranges = [100, 300, 200]
    pcts = compute_current_percentages(ranges)
    assert pcts == [0, 100, 50]
    assert compute_current_percentages([150, 150]) == [50, 50]


def test_closed_events_start_and_end_badges():
    events_start = build_closed_events(6, 21)
    assert any(e["species_id"] == "nakji" and e["kind"] == "start" for e in events_start)
    events_end = build_closed_events(6, 1)
    assert any(e["species_id"] == "ojingeo" and e["kind"] == "end" for e in events_end)
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest tests/test_tide_calc.py -v`
Expected: FAIL

- [ ] **Step 3: `tide_calc.py` 및 `generate_data.py` 구현**

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest tests/ -v`
Expected: PASS (all generator tests pass)

- [ ] **Step 5: 커밋**

```bash
git add generator/services/tide_calc.py generator/generate_data.py generator/tests/test_tide_calc.py
git commit -m "feat(generator): implement tide diff, current percentage, and JSON builder"
```

---

### Task 5: Frontend 스캐폴딩, 타입, 네이비 테마 & 데이터 훅

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/src/types/calendar.ts`
- Create: `frontend/src/data/species.ts`
- Create: `frontend/src/hooks/useCalendarData.ts`
- Create: `frontend/src/styles/theme.css`
- Test: `frontend/src/hooks/useCalendarData.test.ts`

**Interfaces:**
- Produces: `CalendarMonthData`, `DayData`, `PortSummary`, `ManifestData`, `useCalendarData(portId, year, month)`

- [ ] **Step 1: Vite React TS 초기화 및 테스트 설정**

```bash
cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

`frontend/src/hooks/useCalendarData.test.ts` 작성 (`BASE_URL` 서브패스 조합 검증, 지원 범위 밖 연도 에러 처리, fetch 실패 재시도 상태 검증).

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/frontend && npx vitest run src/hooks/useCalendarData.test.ts`
Expected: FAIL

- [ ] **Step 3: `calendar.ts`, `species.ts`, `useCalendarData.ts`, `theme.css`, `vite.config.ts` (`base: './'`) 구현**

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/frontend && npx vitest run`
Expected: PASS

- [ ] **Step 5: 커밋**

```bash
git add frontend/
git commit -m "feat(frontend): scaffold Vite React TS app with navy theme and data hook"
```

---

### Task 6: 월간 조석 달력 UI (`CalendarHeader`, `SpeciesDashboard`, `CalendarGrid`, `DayCell`)

**Files:**
- Create: `frontend/src/components/TopControlBar.tsx`
- Create: `frontend/src/components/CalendarHeader.tsx`
- Create: `frontend/src/components/SpeciesDashboard.tsx`
- Create: `frontend/src/components/CalendarGrid.tsx`
- Create: `frontend/src/components/DayCell.tsx`
- Create: `frontend/src/components/MoonIcon.tsx`
- Test: `frontend/src/components/DayCell.test.tsx`

**Interfaces:**
- Consumes: `DayData`, `SpeciesConfig`, `CalendarMonthData`
- Produces: 인터랙티브 월간 조석 달력 (어종 필터 하이라이트, 금어기 경고, 모바일 반응형 포함)

- [ ] **Step 1: 실패 테스트 작성 (`DayCell.test.tsx`)**
  - 조석 4타임 `▲/▼` 표기, 어종 필터 선택 시 `◎` 하이라이트 클래스 적용, 금어기 날짜 경고 배지 표시 테스트.

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/frontend && npx vitest run src/components/DayCell.test.tsx`
Expected: FAIL

- [ ] **Step 3: 컴포넌트 구현**

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/frontend && npx vitest run`
Expected: PASS

- [ ] **Step 5: 커밋**

```bash
git add frontend/src/components/
git commit -m "feat(frontend): implement monthly tide calendar grid and 21-species dashboard"
```

---

### Task 7: 날짜 상세 패널(`DayDetailPanel`) 및 부록 뷰 2종(`TideMatrixView`, `ClosedSeasonView`)

**Files:**
- Create: `frontend/src/components/DayDetailPanel.tsx`
- Create: `frontend/src/views/TideMatrixView.tsx`
- Create: `frontend/src/views/ClosedSeasonView.tsx`
- Modify: `frontend/src/App.tsx`
- Test: `frontend/src/App.test.tsx`

- [ ] **Step 1: 실패 테스트 작성 (`App.test.tsx`)**
  - 날짜 셀 클릭 시 `DayDetailPanel` 열림 및 물돌이/추천 어종 표시, `어종별 물때표` 탭 전환 후 어종 클릭 시 달력 필터로 이동, `금어기·금지체장` 탭 검색 필터링 테스트.

- [ ] **Step 2: 테스트 실패 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/frontend && npx vitest run src/App.test.tsx`
Expected: FAIL

- [ ] **Step 3: `DayDetailPanel`, `TideMatrixView`, `ClosedSeasonView`, `App.tsx` 구현**

- [ ] **Step 4: 테스트 통과 확인**

Run: `cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/frontend && npx vitest run`
Expected: PASS

- [ ] **Step 5: 커밋**

```bash
git add frontend/src/
git commit -m "feat(frontend): add day detail panel and appendix views"
```

---

### Task 8: 2025~2030 정적 데이터 생성, GitHub Actions 배포 워크플로우 & 전체 검증

**Files:**
- Create: `.github/workflows/deploy.yml`
- Create: `README.md`

- [ ] **Step 1: 28개 항구 × 2025~2030 정적 JSON 생성 실행**

Run:
```bash
cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator
.venv/bin/python generate_data.py --start-year 2025 --end-year 2030 --out ../frontend/public/data
```
Expected: `manifest.json` 및 월간 JSON 파일 생성 완료.

- [ ] **Step 2: 전체 테스트 및 프로덕션 빌드 검증**

Run:
```bash
cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/generator && .venv/bin/pytest -v
cd /home/ttolmany/.gemini/antigravity-cli/scratch/sea-fishing-calendar/frontend && npx vitest run && npm run build
```
Expected: 모든 테스트 통과 및 `frontend/dist/` 빌드 성공.

- [ ] **Step 3: `.github/workflows/deploy.yml` 및 `README.md` 작성**
  - GitHub Pages 배포 워크플로우(`actions/upload-pages-artifact`, `actions/deploy-pages`) 작성.

- [ ] **Step 4: 감사 세션 사전 리뷰 요청 (글로벌 규칙 6번)**
  - 변경 내역, 테스트 결과, 빌드 결과를 감사 세션(`0627caa5-1a0c-43ec-a254-75f5a7e4576b`)에 전송해 최종 승인을 받은 후 커밋/배포를 완료한다.
