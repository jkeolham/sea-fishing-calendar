from data.ports import PORTS
from data.species import SPECIES, is_closed_on, TIDE_KEYS


def test_ports_count_and_uniqueness():
    assert 25 <= len(PORTS) <= 40
    ids = [p["id"] for p in PORTS]
    assert len(ids) == len(set(ids))
    regions = {p["region"] for p in PORTS}
    assert regions == {"서해권", "남해권", "동해권", "제주권"}
    for p in PORTS:
        assert p["khoa_obs_code"].startswith("DT_")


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
