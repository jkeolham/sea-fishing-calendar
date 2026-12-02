import json
import os
import sqlite3
import time
import urllib.parse
import urllib.request
from typing import Callable, Literal, TypedDict


class TideEvent(TypedDict):
    datetime: str
    time: str
    type: Literal["high", "low"]
    level_cm: int


KHOA_TIDE_URL = "https://apis.data.go.kr/1192136/tideFcstHghLw/GetTideFcstHghLwApiService"


def parse_khoa_tide_items(raw_items: list[dict]) -> list[TideEvent]:
    events: list[TideEvent] = []
    for item in raw_items:
        raw_dt = str(item.get("tph_time") or item.get("tphTime") or "").strip()
        if len(raw_dt) >= 16:
            dt_str = raw_dt[:16]
            time_str = raw_dt[11:16]
        else:
            continue
        hl_raw = str(item.get("hl_code") or item.get("hlCode") or "").strip()
        tide_type: Literal["high", "low"] = "high" if hl_raw in ("고조", "high", "H") else "low"
        level_cm = int(round(float(item.get("tph_level") or item.get("tphLevel") or 0)))
        events.append({
            "datetime": dt_str,
            "time": time_str,
            "type": tide_type,
            "level_cm": level_cm,
        })
    events.sort(key=lambda e: e["datetime"])
    return events


class KhoaTideClient:
    def __init__(
        self,
        api_key: str = "",
        db_path: str = "cache.db",
        fetcher: Callable[[str, str], list[TideEvent]] | None = None,
    ) -> None:
        self.api_key = api_key
        self.db_path = db_path
        self._fetcher = fetcher or self._fetch_from_khoa
        self._init_db()

    def _init_db(self) -> None:
        parent = os.path.dirname(self.db_path)
        if parent:
            os.makedirs(parent, exist_ok=True)
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS tide_cache (
                    obs_code TEXT NOT NULL,
                    date_str TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    PRIMARY KEY (obs_code, date_str)
                )
                """
            )

    def _fetch_from_khoa(self, obs_code: str, date_str: str) -> list[TideEvent]:
        req_date = date_str.replace("-", "")
        qs = urllib.parse.urlencode({
            "serviceKey": self.api_key,
            "obsCode": obs_code,
            "reqDate": req_date,
            "type": "json",
            "numOfRows": 20,
            "pageNo": 1,
        })
        last_err: Exception | None = None
        for attempt in range(3):
            try:
                with urllib.request.urlopen(f"{KHOA_TIDE_URL}?{qs}", timeout=15) as r:
                    body = json.loads(r.read().decode("utf-8"))
                items = body.get("body", {}).get("items", {}).get("item", [])
                if isinstance(items, dict):
                    items = [items]
                return parse_khoa_tide_items(items)
            except Exception as exc:
                last_err = exc
                if attempt < 2:
                    time.sleep(0.5 * (2 ** attempt))
        raise RuntimeError(f"KHOA tide fetch failed for {obs_code} {date_str}: {last_err}")

    def get_day_tides(self, obs_code: str, date_str: str) -> list[TideEvent]:
        with sqlite3.connect(self.db_path) as conn:
            row = conn.execute(
                "SELECT payload_json FROM tide_cache WHERE obs_code = ? AND date_str = ?",
                (obs_code, date_str),
            ).fetchone()
            if row is not None:
                return json.loads(row[0])

        events = self._fetcher(obs_code, date_str)
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                "INSERT OR REPLACE INTO tide_cache (obs_code, date_str, payload_json) VALUES (?, ?, ?)",
                (obs_code, date_str, json.dumps(events, ensure_ascii=False)),
            )
        return events
