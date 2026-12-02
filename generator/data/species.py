from typing import TypedDict


TIDE_KEYS = ["jogeum", "musi", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"]


class ClosedSeason(TypedDict):
    start_mm: int
    start_dd: int
    end_mm: int
    end_dd: int
    label: str
    note: str


class SpeciesConfig(TypedDict):
    id: str
    name: str
    category: str
    closed_seasons: list[ClosedSeason]
    closed_summary: str
    min_size: str
    tide_suitability: dict[str, str]
    best_time_hint: str


def _suit(best: list[str], good: list[str]) -> dict[str, str]:
    res = {}
    for k in TIDE_KEYS:
        if k in best:
            res[k] = "◎"
        elif k in good:
            res[k] = "○"
        else:
            res[k] = "△"
    return res


SPECIES: list[SpeciesConfig] = [
    {
        "id": "hanchi", "name": "한치", "category": "두족류",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "제한 없음",
        "tide_suitability": _suit(["jogeum", "musi", "1", "12", "13"], ["2", "3", "10", "11"]),
        "best_time_hint": "야간 · 달 어두운 때",
    },
    {
        "id": "ojingeo", "name": "오징어", "category": "두족류",
        "closed_seasons": [{"start_mm": 4, "start_dd": 1, "end_mm": 5, "end_dd": 31, "label": "4/1~5/31", "note": "근해채낚기·연안복합 4/1~4/30"}],
        "closed_summary": "4/1~5/31",
        "min_size": "외투장 15cm↓",
        "tide_suitability": _suit(["jogeum", "musi", "1", "12", "13"], ["2", "3", "11"]),
        "best_time_hint": "새벽 · 야간",
    },
    {
        "id": "munui_ojingeo", "name": "무늬오징어", "category": "두족류",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "제한 없음",
        "tide_suitability": _suit(["2", "3", "4", "10", "11"], ["1", "5", "9", "12"]),
        "best_time_hint": "물 흐름이 시작되는 들물·날물",
    },
    {
        "id": "gapojingeo", "name": "갑오징어", "category": "두족류",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "제한 없음",
        "tide_suitability": _suit(["jogeum", "musi", "1", "2", "3", "11", "12", "13"], ["4", "10"]),
        "best_time_hint": "물 살아가는 전후 2시간",
    },
    {
        "id": "jukkumi", "name": "쭈꾸미", "category": "두족류",
        "closed_seasons": [{"start_mm": 5, "start_dd": 11, "end_mm": 8, "end_dd": 31, "label": "5/11~8/31", "note": "전국"}],
        "closed_summary": "5/11~8/31",
        "min_size": "제한 없음",
        "tide_suitability": _suit(["jogeum", "musi", "1", "2", "12", "13"], ["3", "4", "10", "11"]),
        "best_time_hint": "만조 전후 · 초들물/초날물",
    },
    {
        "id": "muneo", "name": "문어", "category": "두족류",
        "closed_seasons": [{"start_mm": 5, "start_dd": 16, "end_mm": 6, "end_dd": 30, "label": "5/16~6/30", "note": "참문어(서해·충남·군산·울산·부산 등 지자체별 상이)"}],
        "closed_summary": "5/16~6/30",
        "min_size": "참문어 제한 없음",
        "tide_suitability": _suit(["jogeum", "musi", "1", "2", "12", "13"], ["3", "4", "11"]),
        "best_time_hint": "조류 약한 물돌이 전후",
    },
    {
        "id": "nakji", "name": "낙지", "category": "두족류",
        "closed_seasons": [{"start_mm": 6, "start_dd": 1, "end_mm": 6, "end_dd": 30, "label": "6/1~6/30", "note": "시·도지사 별도 고시 기간 우선"}],
        "closed_summary": "6/1~6/30",
        "min_size": "제한 없음",
        "tide_suitability": _suit(["jogeum", "musi", "1", "2", "13"], ["3", "11", "12"]),
        "best_time_hint": "초들물 · 간조 물돌이",
    },
    {
        "id": "gwangeo", "name": "광어", "category": "저서/어초",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "금지체장 35cm↓",
        "tide_suitability": _suit(["2", "3", "4", "5", "10", "11"], ["1", "6", "9", "12"]),
        "best_time_hint": "들물·날물 초입 · 해뜰녘",
    },
    {
        "id": "dodari", "name": "도다리", "category": "저서/어초",
        "closed_seasons": [{"start_mm": 12, "start_dd": 1, "end_mm": 1, "end_dd": 31, "label": "12/1~1/31", "note": "문치가자미 기준"}],
        "closed_summary": "12/1~1/31",
        "min_size": "금지체장 20cm↓",
        "tide_suitability": _suit(["1", "2", "3", "4", "11", "12"], ["jogeum", "5", "10", "13"]),
        "best_time_hint": "오전 들물 · 낮 시간",
    },
    {
        "id": "gajami", "name": "가자미", "category": "저서/어초",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "금지체장 20cm↓",
        "tide_suitability": _suit(["2", "3", "4", "11", "12"], ["1", "5", "10", "13"]),
        "best_time_hint": "중들물 · 중날물",
    },
    {
        "id": "ureok", "name": "우럭", "category": "저서/어초",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "금지체장 23cm↓",
        "tide_suitability": _suit(["1", "2", "3", "11", "12", "13"], ["jogeum", "musi", "4", "10"]),
        "best_time_hint": "물돌이 전후 · 어초권",
    },
    {
        "id": "noraemi", "name": "노래미", "category": "저서/어초",
        "closed_seasons": [{"start_mm": 11, "start_dd": 1, "end_mm": 12, "end_dd": 31, "label": "11/1~12/31", "note": "쥐노래미 기준"}],
        "closed_summary": "11/1~12/31",
        "min_size": "금지체장 20cm↓",
        "tide_suitability": _suit(["1", "2", "3", "11", "12"], ["jogeum", "4", "10", "13"]),
        "best_time_hint": "낮 시간 · 암초 주변",
    },
    {
        "id": "bollak", "name": "볼락", "category": "저서/어초",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "금지체장 15cm↓",
        "tide_suitability": _suit(["2", "3", "4", "10", "11", "12"], ["1", "5", "9", "13"]),
        "best_time_hint": "해질녘 · 야간 들물",
    },
    {
        "id": "bulkbari", "name": "붉바리", "category": "저서/어초",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "제한 없음",
        "tide_suitability": _suit(["1", "2", "3", "11", "12"], ["jogeum", "4", "10", "13"]),
        "best_time_hint": "초들물 · 초날물",
    },
    {
        "id": "nongeo", "name": "농어", "category": "회유/선상",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "금지체장 30cm↓",
        "tide_suitability": _suit(["5", "6", "7", "8", "9"], ["4", "10"]),
        "best_time_hint": "사리 전후 조류 강할 때",
    },
    {
        "id": "chamdom", "name": "참돔", "category": "회유/선상",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "금지체장 24cm↓",
        "tide_suitability": _suit(["4", "5", "6", "7", "8", "9"], ["3", "10"]),
        "best_time_hint": "해뜰녘 · 본류대 들물",
    },
    {
        "id": "bangeo", "name": "방어", "category": "회유/선상",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "금지체장 30cm↓",
        "tide_suitability": _suit(["5", "6", "7", "8", "9"], ["4", "10", "11"]),
        "best_time_hint": "사리 전후 · 빠른 조류",
    },
    {
        "id": "busiri", "name": "부시리", "category": "회유/선상",
        "closed_seasons": [], "closed_summary": "금어기 없음",
        "min_size": "제한 없음",
        "tide_suitability": _suit(["5", "6", "7", "8", "9"], ["4", "10", "11"]),
        "best_time_hint": "오전 중들물 · 갯바위 여밭",
    },
    {
        "id": "samchi", "name": "삼치", "category": "회유/선상",
        "closed_seasons": [{"start_mm": 5, "start_dd": 1, "end_mm": 5, "end_dd": 31, "label": "5/1~5/31", "note": "전국"}],
        "closed_summary": "5/1~5/31",
        "min_size": "제한 없음",
        "tide_suitability": _suit(["4", "5", "6", "7", "8", "9"], ["3", "10"]),
        "best_time_hint": "새벽 · 오전 피딩 타임",
    },
    {
        "id": "galchi", "name": "갈치", "category": "회유/선상",
        "closed_seasons": [{"start_mm": 7, "start_dd": 1, "end_mm": 7, "end_dd": 31, "label": "7/1~7/31", "note": "근해채낚기 등 예외 확인"}],
        "closed_summary": "7/1~7/31",
        "min_size": "항문장 18cm↓",
        "tide_suitability": _suit(["jogeum", "musi", "1", "2", "12", "13"], ["3", "4", "10", "11"]),
        "best_time_hint": "야간 집어등 · 물 약할 때",
    },
    {
        "id": "kkotge", "name": "꽃게", "category": "갑각류",
        "closed_seasons": [{"start_mm": 6, "start_dd": 21, "end_mm": 8, "end_dd": 20, "label": "6/21~8/20", "note": "서해 특정해역 일부 기간 상이"}],
        "closed_summary": "6/21~8/20",
        "min_size": "두흉갑장 6.4cm↓",
        "tide_suitability": _suit(["jogeum", "musi", "1", "2", "12", "13"], ["3", "11"]),
        "best_time_hint": "조류 완만한 날물/들물",
    },
]


def is_closed_on(species: SpeciesConfig, month: int, day: int) -> bool:
    mmdd = month * 100 + day
    for cs in species["closed_seasons"]:
        start = cs["start_mm"] * 100 + cs["start_dd"]
        end = cs["end_mm"] * 100 + cs["end_dd"]
        if start <= end:
            if start <= mmdd <= end:
                return True
        else:
            if mmdd >= start or mmdd <= end:
                return True
    return False
