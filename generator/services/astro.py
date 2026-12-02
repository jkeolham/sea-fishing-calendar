from datetime import date, datetime, timezone
from korean_lunar_calendar import KoreanLunarCalendar

_TIDE_LABELS = [
    ("1물", "1"), ("2물", "2"), ("3물", "3"), ("4물", "4"), ("5물", "5"),
    ("6물", "6"), ("7물", "7"), ("8물", "8"), ("9물", "9"), ("10물", "10"),
    ("11물", "11"), ("12물", "12"), ("13물", "13"), ("14물", "musi"), ("조금", "jogeum"),
]

_FIXED_HOLIDAYS = {
    (1, 1): "신정",
    (3, 1): "삼일절",
    (5, 5): "어린이날",
    (6, 6): "현충일",
    (8, 15): "광복절",
    (10, 3): "개천절",
    (10, 9): "한글날",
    (12, 25): "성탄절",
}

# 24절기 근사 양력 날짜 (2025~2030년 기준 ±0~1일 오차)
_SOLAR_TERMS = {
    (2, 4): "입춘", (3, 21): "춘분", (4, 5): "청명", (5, 6): "입하",
    (6, 6): "망종", (6, 21): "하지", (7, 7): "소서", (7, 23): "대서",
    (8, 8): "입추", (8, 23): "처서", (9, 8): "백로", (9, 23): "추분",
    (10, 8): "한로", (11, 7): "입동", (12, 7): "대설", (12, 22): "동지",
}


def get_lunar_info(year: int, month: int, day: int) -> dict:
    cal = KoreanLunarCalendar()
    cal.setSolarDate(year, month, day)
    l_month = cal.lunarMonth
    l_day = cal.lunarDay
    idx = (l_day - 9) % 15
    tide_name, tide_key = _TIDE_LABELS[idx]
    return {
        "lunar": f"{l_month}.{l_day}",
        "lunar_month": l_month,
        "lunar_day": l_day,
        "is_intercalation": bool(cal.isIntercalation),
        "tide_name": tide_name,
        "tide_key": tide_key,
    }


def get_moon_phase(year: int, month: int, day: int) -> float:
    ref_new_moon = datetime(2000, 1, 6, 18, 14, tzinfo=timezone.utc)
    target = datetime(year, month, day, 3, 0, tzinfo=timezone.utc)  # KST 정오(12:00)
    synodic_month = 29.53058867
    days_since = (target - ref_new_moon).total_seconds() / 86400.0
    phase = (days_since % synodic_month) / synodic_month
    return round(phase, 3)


def get_moon_event(year: int, month: int, day: int) -> str | None:
    p_today = get_moon_phase(year, month, day)
    # 전날과 비교해 0(삭), 0.25(상현), 0.5(망), 0.75(하현) 통과 여부 판별
    prev = date.fromordinal(date(year, month, day).toordinal() - 1)
    p_prev = get_moon_phase(prev.year, prev.month, prev.day)
    if p_prev > p_today:
        return "삭"
    for target, label in ((0.25, "상현"), (0.5, "망"), (0.75, "하현")):
        if p_prev < target <= p_today:
            return label
    return None


def get_holidays(year: int, month: int, day: int) -> list[str]:
    result: list[str] = []
    if (month, day) in _FIXED_HOLIDAYS:
        result.append(_FIXED_HOLIDAYS[(month, day)])

    lunar = get_lunar_info(year, month, day)
    if not lunar["is_intercalation"]:
        lm, ld = lunar["lunar_month"], lunar["lunar_day"]
        if (lm, ld) == (1, 1):
            result.append("설날")
        elif (lm, ld) == (1, 2):
            result.append("설날 연휴")
        elif (lm, ld) == (4, 8):
            result.append("부처님오신날")
        elif (lm, ld) == (5, 5):
            result.append("단오")
        elif (lm, ld) == (8, 14):
            result.append("추석 연휴")
        elif (lm, ld) == (8, 15):
            result.append("추석")
        elif (lm, ld) == (8, 16):
            result.append("추석 연휴")

    if (month, day) in _SOLAR_TERMS:
        result.append(_SOLAR_TERMS[(month, day)])

    return result
