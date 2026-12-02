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
