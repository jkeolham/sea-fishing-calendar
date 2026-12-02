from typing import TypedDict


class PortConfig(TypedDict):
    id: str
    name: str
    region: str
    khoa_obs_code: str
    lat: float
    lon: float


PORTS: list[PortConfig] = [
    # 서해권 (10곳)
    {"id": "incheon", "name": "인천(연안부두)", "region": "서해권", "khoa_obs_code": "DT_0001", "lat": 37.452, "lon": 126.592},
    {"id": "yeongheung", "name": "영흥도(진두항)", "region": "서해권", "khoa_obs_code": "DT_0043", "lat": 37.239, "lon": 126.429},
    {"id": "jeongok", "name": "화성(전곡항)", "region": "서해권", "khoa_obs_code": "DT_0002", "lat": 37.186, "lon": 126.651},
    {"id": "gungpyeong", "name": "화성(궁평항)", "region": "서해권", "khoa_obs_code": "DT_0002", "lat": 37.116, "lon": 126.678},
    {"id": "tando", "name": "대부도(탄도항)", "region": "서해권", "khoa_obs_code": "DT_0002", "lat": 37.189, "lon": 126.647},
    {"id": "sinjindo", "name": "태안(신진도항)", "region": "서해권", "khoa_obs_code": "DT_0067", "lat": 36.680, "lon": 126.133},
    {"id": "anheung", "name": "태안(안흥항)", "region": "서해권", "khoa_obs_code": "DT_0067", "lat": 36.676, "lon": 126.131},
    {"id": "anmyeondo", "name": "안면도(영목항)", "region": "서해권", "khoa_obs_code": "DT_0025", "lat": 36.398, "lon": 126.426},
    {"id": "boryeong", "name": "보령(대천항)", "region": "서해권", "khoa_obs_code": "DT_0025", "lat": 36.327, "lon": 126.503},
    {"id": "ocheon", "name": "보령(오천항)", "region": "서해권", "khoa_obs_code": "DT_0025", "lat": 36.440, "lon": 126.520},
    {"id": "hongwon", "name": "서천(홍원항)", "region": "서해권", "khoa_obs_code": "DT_0024", "lat": 36.156, "lon": 126.505},
    {"id": "gunsan", "name": "군산(비응항)", "region": "서해권", "khoa_obs_code": "DT_0018", "lat": 35.936, "lon": 126.535},
    {"id": "mokpo", "name": "목포(북항)", "region": "서해권", "khoa_obs_code": "DT_0007", "lat": 34.779, "lon": 126.376},
    # 남해권 (10곳)
    {"id": "jindo", "name": "진도(서망항)", "region": "남해권", "khoa_obs_code": "DT_0028", "lat": 34.378, "lon": 126.129},
    {"id": "wando", "name": "완도항", "region": "남해권", "khoa_obs_code": "DT_0027", "lat": 34.315, "lon": 126.759},
    {"id": "nokdong", "name": "고흥(녹동항)", "region": "남해권", "khoa_obs_code": "DT_0026", "lat": 34.528, "lon": 127.143},
    {"id": "yeosu_hwatae", "name": "여수(화태도)", "region": "남해권", "khoa_obs_code": "DT_0016", "lat": 34.588, "lon": 127.736},
    {"id": "yeosu_gukdong", "name": "여수(국동항)", "region": "남해권", "khoa_obs_code": "DT_0016", "lat": 34.733, "lon": 127.728},
    {"id": "mijo", "name": "남해(미조항)", "region": "남해권", "khoa_obs_code": "DT_0062", "lat": 34.711, "lon": 128.046},
    {"id": "samcheonpo", "name": "사천(삼천포항)", "region": "남해권", "khoa_obs_code": "DT_0061", "lat": 34.924, "lon": 128.069},
    {"id": "tongyeong", "name": "통영항", "region": "남해권", "khoa_obs_code": "DT_0014", "lat": 34.841, "lon": 128.423},
    {"id": "geoje", "name": "거제(지세포항)", "region": "남해권", "khoa_obs_code": "DT_0063", "lat": 34.832, "lon": 128.703},
    {"id": "busan", "name": "부산(가덕/다대포)", "region": "남해권", "khoa_obs_code": "DT_0005", "lat": 35.046, "lon": 128.966},
    # 동해권 (5곳)
    {"id": "ulsan", "name": "울산(방어진항)", "region": "동해권", "khoa_obs_code": "DT_0020", "lat": 35.483, "lon": 129.433},
    {"id": "pohang", "name": "포항(구룡포항)", "region": "동해권", "khoa_obs_code": "DT_0091", "lat": 35.991, "lon": 129.557},
    {"id": "uljin", "name": "울진(후포항)", "region": "동해권", "khoa_obs_code": "DT_0011", "lat": 36.678, "lon": 129.453},
    {"id": "gangneung", "name": "강릉(주문진항)", "region": "동해권", "khoa_obs_code": "DT_0006", "lat": 37.892, "lon": 128.829},
    {"id": "sokcho", "name": "속초항", "region": "동해권", "khoa_obs_code": "DT_0012", "lat": 38.207, "lon": 128.594},
    # 제주권 (9곳)
    {"id": "jeju", "name": "제주항", "region": "제주권", "khoa_obs_code": "DT_0004", "lat": 33.527, "lon": 126.543},
    {"id": "aewol", "name": "제주(애월항)", "region": "제주권", "khoa_obs_code": "DT_0004", "lat": 33.466, "lon": 126.329},
    {"id": "hallim", "name": "제주(한림항)", "region": "제주권", "khoa_obs_code": "DT_0004", "lat": 33.414, "lon": 126.262},
    {"id": "sinchang", "name": "제주(신창항)", "region": "제주권", "khoa_obs_code": "DT_0004", "lat": 33.344, "lon": 126.173},
    {"id": "moseulpo", "name": "서귀포(모슬포항)", "region": "제주권", "khoa_obs_code": "DT_0010", "lat": 33.218, "lon": 126.251},
    {"id": "sagye", "name": "서귀포(사계항)", "region": "제주권", "khoa_obs_code": "DT_0010", "lat": 33.227, "lon": 126.308},
    {"id": "gangjeong", "name": "서귀포(강정항)", "region": "제주권", "khoa_obs_code": "DT_0010", "lat": 33.226, "lon": 126.476},
    {"id": "seogwipo", "name": "서귀포항", "region": "제주권", "khoa_obs_code": "DT_0010", "lat": 33.240, "lon": 126.562},
    {"id": "seongsan", "name": "성산포항", "region": "제주권", "khoa_obs_code": "DT_0022", "lat": 33.475, "lon": 126.928},
]
