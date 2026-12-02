from services.tide_calc import (
    compute_tide_diffs,
    compute_current_percentages,
    build_closed_events,
    build_month_json,
)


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
    assert compute_current_percentages([]) == []


def test_closed_events_start_and_end_badges():
    events_start = build_closed_events(2027, 6, 21)
    assert any(e["species_id"] == "kkotge" and e["kind"] == "start" for e in events_start)

    events_end = build_closed_events(2027, 6, 1)
    assert any(e["species_id"] == "ojingeo" and e["kind"] == "end" for e in events_end)
    assert any(e["species_id"] == "samchi" and e["kind"] == "end" for e in events_end)

    # 연도 걸침 도다리 (12/1~1/31) -> 12/1 시작, 2/1 해제
    assert any(e["species_id"] == "dodari" and e["kind"] == "start" for e in build_closed_events(2027, 12, 1))
    assert any(e["species_id"] == "dodari" and e["kind"] == "end" for e in build_closed_events(2027, 2, 1))


def test_build_month_json_structure():
    port = {"id": "boryeong", "name": "보령(대천항)", "region": "서해권", "khoa_obs_code": "DT_0025", "lat": 36.3, "lon": 126.5}
    month_tides = {
        "2027-06-01": [
            {"datetime": "2027-06-01 06:08", "time": "06:08", "type": "high", "level_cm": 213},
            {"datetime": "2027-06-01 12:18", "time": "12:18", "type": "low", "level_cm": 52},
        ]
    }
    doc = build_month_json(port, 2027, 6, prev_last_tide=None, month_tides=month_tides, is_estimated=False)
    assert doc["port"]["id"] == "boryeong"
    assert doc["year"] == 2027
    assert doc["month"] == 6
    assert len(doc["days"]) == 30
    assert doc["days"][0]["date"] == "2027-06-01"
    assert doc["days"][0]["tides"][0]["diff_cm"] is None
    assert doc["days"][0]["tides"][1]["diff_cm"] == -161
