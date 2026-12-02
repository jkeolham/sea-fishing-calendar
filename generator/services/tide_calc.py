import calendar
from datetime import date, timedelta
from data.species import SPECIES, is_closed_on
from services.astro import get_holidays, get_lunar_info, get_moon_event, get_moon_phase


def compute_tide_diffs(day_tides: list[dict], prev_tide: dict | None) -> list[dict]:
    result = []
    last = prev_tide
    for t in day_tides:
        item = dict(t)
        if last is not None:
            item["diff_cm"] = int(t["level_cm"]) - int(last["level_cm"])
        else:
            item["diff_cm"] = None
        result.append(item)
        last = t
    return result


def compute_current_percentages(daily_ranges: list[int]) -> list[int]:
    if not daily_ranges:
        return []
    mn = min(daily_ranges)
    mx = max(daily_ranges)
    if mx == mn:
        return [50 for _ in daily_ranges]
    return [round((r - mn) * 100 / (mx - mn)) for r in daily_ranges]


def build_closed_events(year: int, month: int, day: int) -> list[dict]:
    today = date(year, month, day)
    yesterday = today - timedelta(days=1)
    events: list[dict] = []
    for sp in SPECIES:
        closed_today = is_closed_on(sp, today.month, today.day)
        closed_yest = is_closed_on(sp, yesterday.month, yesterday.day)
        if not closed_yest and closed_today:
            events.append({"species_id": sp["id"], "species_name": sp["name"], "kind": "start"})
        elif closed_yest and not closed_today:
            events.append({"species_id": sp["id"], "species_name": sp["name"], "kind": "end"})
    return events


def build_month_json(
    port: dict,
    year: int,
    month: int,
    prev_last_tide: dict | None,
    month_tides: dict[str, list[dict]],
    is_estimated: bool = False,
) -> dict:
    _, num_days = calendar.monthrange(year, month)
    daily_ranges: list[int] = []
    days_raw: list[tuple[int, str, list[dict]]] = []

    running_prev = prev_last_tide
    for day_num in range(1, num_days + 1):
        date_str = f"{year:04d}-{month:02d}-{day_num:02d}"
        raw_tides = month_tides.get(date_str, [])
        tides_with_diff = compute_tide_diffs(raw_tides, running_prev)
        if raw_tides:
            running_prev = raw_tides[-1]
            levels = [int(t["level_cm"]) for t in raw_tides]
            daily_ranges.append(max(levels) - min(levels))
        else:
            daily_ranges.append(0)
        days_raw.append((day_num, date_str, tides_with_diff))

    pcts = compute_current_percentages(daily_ranges)

    sari_days: list[int] = []
    jogeum_days: list[int] = []
    days_out: list[dict] = []

    for idx, (day_num, date_str, tides_with_diff) in enumerate(days_raw):
        lunar_info = get_lunar_info(year, month, day_num)
        tide_key = lunar_info["tide_key"]
        if tide_key in ("7", "8", "9"):
            sari_days.append(day_num)
        elif tide_key == "jogeum":
            jogeum_days.append(day_num)

        days_out.append({
            "date": date_str,
            "day": day_num,
            "lunar": lunar_info["lunar"],
            "tide_name": lunar_info["tide_name"],
            "tide_key": tide_key,
            "current_pct": pcts[idx] if idx < len(pcts) else 0,
            "moon_phase": get_moon_phase(year, month, day_num),
            "moon_event": get_moon_event(year, month, day_num),
            "holidays": get_holidays(year, month, day_num),
            "closed_events": build_closed_events(year, month, day_num),
            "tides": tides_with_diff,
        })

    return {
        "port": {
            "id": port["id"],
            "name": port["name"],
            "region": port["region"],
        },
        "year": year,
        "month": month,
        "is_estimated": is_estimated,
        "summary": {
            "sari_days": sari_days,
            "jogeum_days": jogeum_days,
        },
        "days": days_out,
    }
