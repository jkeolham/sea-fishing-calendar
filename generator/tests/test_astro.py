from services.astro import get_lunar_info, get_moon_phase, get_holidays


def test_lunar_and_tide_mapping_matches_reference():
    # 2027-06-16 -> 음력 5.12 -> 4물
    info16 = get_lunar_info(2027, 6, 16)
    assert info16["lunar"] == "5.12"
    assert info16["tide_name"] == "4물"
    assert info16["tide_key"] == "4"

    # 2027-06-12 -> 음력 5.8 -> 조금
    info12 = get_lunar_info(2027, 6, 12)
    assert info12["lunar"] == "5.8"
    assert info12["tide_name"] == "조금"
    assert info12["tide_key"] == "jogeum"

    # 2027-06-05 -> 음력 5.1 -> 8물 (사리)
    info5 = get_lunar_info(2027, 6, 5)
    assert info5["lunar"] == "5.1"
    assert info5["tide_name"] == "8물"
    assert info5["tide_key"] == "8"

    assert 0.0 <= get_moon_phase(2027, 6, 16) <= 1.0


def test_holidays_2025_2030():
    assert "현충일" in get_holidays(2027, 6, 6)
    assert "개천절" in get_holidays(2026, 10, 3)
    assert "하지" in get_holidays(2027, 6, 21)
