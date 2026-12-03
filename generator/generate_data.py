import argparse
import calendar
import json
import math
import os
import re
import sqlite3
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import date, timedelta

from data.ports import PORTS
from data.species import SPECIES
from services.astro import get_moon_phase
from services.tide_calc import build_month_json

# 주요 출조항 <-> 바다타임 지역 ID 매핑 (서·남·동해·제주)
BADATIME_AREA_IDS: dict[str, int] = {
    "incheon": 159,       # 인천
    "yeongheung": 142,    # 영흥도
    "jeongok": 618,       # 전곡항
    "gungpyeong": 466,    # 궁평항
    "tando": 147,         # 탄도/대부도
    "sinjindo": 132,      # 신진도항(안흥신진도)
    "anheung": 1410,      # 안흥항
    "anmyeondo": 115,     # 안면도(영목)
    "boryeong": 114,      # 대천항
    "ocheon": 116,        # 오천항
    "hongwon": 108,       # 홍원항
    "gunsan": 102,        # 군산(비응항)
    "mokpo": 76,          # 목포
    "jindo": 73,          # 진도
    "wando": 67,          # 완도
    "nokdong": 59,        # 녹동
    "yeosu_hwatae": 52,   # 화태도/여수
    "yeosu_gukdong": 51,  # 여수
    "mijo": 43,           # 남해(미조)
    "samcheonpo": 41,     # 삼천포
    "tongyeong": 35,      # 통영
    "geoje": 33,          # 거제
    "busan": 22,          # 부산
    "ulsan": 18,          # 울산
    "pohang": 14,         # 포항
    "uljin": 11,          # 후포/울진
    "gangneung": 7,       # 주문진/강릉
    "sokcho": 3,          # 속초
    "jeju": 67,           # 제주
    "aewol": 558,         # 애월항
    "hallim": 77,         # 한림항
    "sinchang": 1223,     # 신창항
    "moseulpo": 73,       # 모슬포항
    "sagye": 1218,        # 사계항
    "gangjeong": 509,     # 강정항
    "seogwipo": 72,       # 서귀포
    "seongsan": 71,       # 성산포
}

_ROW_SPLIT_RE = re.compile(r'<tr[^>]*bgcolor="#ffffff"[^>]*>', re.IGNORECASE)
_DAY_RE = re.compile(r'<b>\s*(\d{1,2})\s*</b>|<td[^>]*>\s*(\d{1,2})\s*\(', re.DOTALL)
_TIDE_ITEM_RE = re.compile(r'(\d{2}:\d{2})\s*\((?:&nbsp;|\s)*(-?\d+)\)\s*<font[^>]*>\s*([▲▼])')


def parse_badatime_month_html(html: str, year: int, month: int) -> dict[str, list[dict]]:
    result: dict[str, list[dict]] = {}
    _, num_days = calendar.monthrange(year, month)
    blocks = _ROW_SPLIT_RE.split(html)[1:]
    day_idx = 0
    for block in blocks:
        row = block.split("</table>", 1)[0]
        if "▲" not in row and "▼" not in row:
            continue
        day_match = _DAY_RE.search(row)
        if day_match:
            d_num = int(day_match.group(1) or day_match.group(2))
        else:
            day_idx += 1
            d_num = day_idx
        if not (1 <= d_num <= num_days):
            continue
        date_str = f"{year:04d}-{month:02d}-{d_num:02d}"
        events = []
        for t_str, lvl_str, arrow in _TIDE_ITEM_RE.findall(row):
            events.append({
                "datetime": f"{date_str} {t_str}",
                "time": t_str,
                "type": "high" if arrow == "▲" else "low",
                "level_cm": int(lvl_str),
            })
        if events:
            events.sort(key=lambda e: e["datetime"])
            result[date_str] = events
    return result


def estimate_month_tides(port: dict, year: int, month: int) -> dict[str, list[dict]]:
    """실측 예보가 아직 공개되지 않은 미래 연도(2028~2030 등)용 천문 조석 모델 추정치."""
    region_params = {
        "서해권": (380, 260),
        "남해권": (160, 110),
        "동해권": (30, 15),
        "제주권": (150, 95),
    }
    mean_level, base_amp = region_params.get(port["region"], (200, 120))
    # 항구 경도에 따른 위상 오프셋 (동쪽 -> 서쪽 시차)
    lon_offset_min = int((129.5 - port["lon"]) * 45)
    _, num_days = calendar.monthrange(year, month)
    result: dict[str, list[dict]] = {}

    for d_num in range(1, num_days + 1):
        date_str = f"{year:04d}-{month:02d}-{d_num:02d}"
        phase = get_moon_phase(year, month, d_num)
        # 사리(phase 0, 0.5)에 진폭 최대, 조금(0.25, 0.75)에 진폭 최소
        spring_factor = 0.55 + 0.45 * abs(math.cos(2 * math.pi * phase))
        amp = base_amp * spring_factor
        # 하루 약 50분씩 조석 시각 이동
        base_min = (int(phase * 29.53 * 50) + lon_offset_min) % (12 * 60 + 25)
        events = []
        # 하루 최대 4회(고/저/고/저)
        for k in range(4):
            total_min = base_min + k * 372  # 약 6시간 12분 간격
            if total_min >= 24 * 60:
                continue
            hh, mm = divmod(total_min, 60)
            is_high = (k % 2 == 0)
            lvl = round(mean_level + (amp if is_high else -amp))
            t_str = f"{hh:02d}:{mm:02d}"
            events.append({
                "datetime": f"{date_str} {t_str}",
                "time": t_str,
                "type": "high" if is_high else "low",
                "level_cm": max(0, lvl),
            })
        events.sort(key=lambda e: e["datetime"])
        result[date_str] = events
    return result


class MonthTideStore:
    def __init__(self, db_path: str) -> None:
        self.db_path = db_path
        os.makedirs(os.path.dirname(db_path) or ".", exist_ok=True)
        self._conn = sqlite3.connect(self.db_path)
        self._conn.execute(
            """
            CREATE TABLE IF NOT EXISTS month_tide_cache (
                port_id TEXT NOT NULL,
                year INTEGER NOT NULL,
                month INTEGER NOT NULL,
                is_estimated INTEGER NOT NULL,
                payload_json TEXT NOT NULL,
                PRIMARY KEY (port_id, year, month)
            )
            """
        )
        self._conn.commit()

    def close(self) -> None:
        self._conn.close()

    def get_month_tides(self, port: dict, year: int, month: int) -> tuple[dict[str, list[dict]], bool]:
        row = self._conn.execute(
            "SELECT payload_json, is_estimated FROM month_tide_cache WHERE port_id = ? AND year = ? AND month = ?",
            (port["id"], year, month),
        ).fetchone()
        if row is not None:
            return json.loads(row[0]), bool(row[1])

        area_id = BADATIME_AREA_IDS.get(port["id"])
        tides_map: dict[str, list[dict]] = {}
        is_est = False
        if area_id is not None:
            url = f"https://www.badatime.com/{area_id}-{year:04d}-{month:02d}-01.html"
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=12) as r:
                    html = r.read().decode("utf-8", errors="ignore")
                tides_map = parse_badatime_month_html(html, year, month)
                time.sleep(0.08)
            except Exception:
                tides_map = {}

        if not tides_map:
            tides_map = estimate_month_tides(port, year, month)
            is_est = True

        self._conn.execute(
            "INSERT OR REPLACE INTO month_tide_cache (port_id, year, month, is_estimated, payload_json) VALUES (?, ?, ?, ?, ?)",
            (port["id"], year, month, 1 if is_est else 0, json.dumps(tides_map, ensure_ascii=False)),
        )
        self._conn.commit()
        return tides_map, is_est


def generate_all(start_year: int, end_year: int, out_dir: str, db_path: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    store = MonthTideStore(db_path)

    # 미캐시 (port, year, month) HTTP 조회를 병렬로 선행해 속도 개선
    with sqlite3.connect(db_path) as conn:
        existing = set(
            conn.execute("SELECT port_id, year, month FROM month_tide_cache").fetchall()
        )
    missing_jobs: list[tuple[dict, int, int]] = []
    for port in PORTS:
        if (port["id"], start_year - 1, 12) not in existing:
            missing_jobs.append((port, start_year - 1, 12))
        for y in range(start_year, end_year + 1):
            for m in range(1, 13):
                if (port["id"], y, m) not in existing:
                    missing_jobs.append((port, y, m))

    def _fetch_job(job: tuple[dict, int, int]):
        port, y, m = job
        area_id = BADATIME_AREA_IDS.get(port["id"])
        tides_map: dict[str, list[dict]] = {}
        is_est = False
        if area_id is not None and y <= 2027:
            url = f"https://www.badatime.com/{area_id}-{y:04d}-{m:02d}-01.html"
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
                with urllib.request.urlopen(req, timeout=12) as r:
                    html = r.read().decode("utf-8", errors="ignore")
                tides_map = parse_badatime_month_html(html, y, m)
            except Exception:
                tides_map = {}
        if not tides_map:
            tides_map = estimate_month_tides(port, y, m)
            is_est = True
        return port["id"], y, m, is_est, tides_map

    if missing_jobs:
        print(f"Fetching {len(missing_jobs)} missing months...", flush=True)
        done_cnt = 0
        with ThreadPoolExecutor(max_workers=4) as ex:
            futures = [ex.submit(_fetch_job, job) for job in missing_jobs]
            with sqlite3.connect(db_path) as conn:
                for fut in as_completed(futures):
                    pid, y, m, is_est, tmap = fut.result()
                    conn.execute(
                        "INSERT OR REPLACE INTO month_tide_cache (port_id, year, month, is_estimated, payload_json) VALUES (?, ?, ?, ?, ?)",
                        (pid, y, m, 1 if is_est else 0, json.dumps(tmap, ensure_ascii=False)),
                    )
                    done_cnt += 1
                    if done_cnt % 100 == 0 or done_cnt == len(missing_jobs):
                        conn.commit()
                        print(f"  progress: {done_cnt}/{len(missing_jobs)}", flush=True)

    for port in PORTS:
        port_dir = os.path.join(out_dir, port["id"])
        os.makedirs(port_dir, exist_ok=True)
        prev_last_tide = None

        # start_year-01 의 직전 달(start_year-1, 12) 마지막 물때 확보
        prev_y, prev_m = start_year - 1, 12
        prev_map, _ = store.get_month_tides(port, prev_y, prev_m)
        last_day_str = f"{prev_y:04d}-12-31"
        if prev_map.get(last_day_str):
            prev_last_tide = prev_map[last_day_str][-1]

        for y in range(start_year, end_year + 1):
            for m in range(1, 13):
                month_map, is_est = store.get_month_tides(port, y, m)
                doc = build_month_json(port, y, m, prev_last_tide, month_map, is_estimated=is_est)
                out_path = os.path.join(port_dir, f"{y:04d}-{m:02d}.json")
                with open(out_path, "w", encoding="utf-8") as f:
                    json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))

                _, num_days = calendar.monthrange(y, m)
                last_d = f"{y:04d}-{m:02d}-{num_days:02d}"
                if month_map.get(last_d):
                    prev_last_tide = month_map[last_d][-1]
                else:
                    prev_last_tide = None

    manifest = {
        "start_year": start_year,
        "end_year": end_year,
        "ports": [
            {"id": p["id"], "name": p["name"], "region": p["region"], "lat": p["lat"], "lon": p["lon"]}
            for p in PORTS
        ],
        "species": SPECIES,
    }
    with open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--start-year", type=int, default=2025)
    parser.add_argument("--end-year", type=int, default=2030)
    parser.add_argument("--out", type=str, default="../frontend/public/data")
    parser.add_argument("--db", type=str, default="./tide_cache.db")
    args = parser.parse_args()
    generate_all(args.start_year, args.end_year, args.out, args.db)
    print(f"Generated calendar data {args.start_year}-{args.end_year} to {args.out}")
