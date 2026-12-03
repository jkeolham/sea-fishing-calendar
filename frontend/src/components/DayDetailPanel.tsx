import { isSpeciesClosedOn } from "../data/species";
import { useMarineWeather } from "../hooks/useMarineWeather";
import type { DayData, SpeciesConfig } from "../types/calendar";
import { MoonIcon } from "./MoonIcon";
import { TideCurveChart } from "./TideCurveChart";

interface DayDetailPanelProps {
  day: DayData;
  month: number;
  portName: string;
  portLat?: number;
  portLon?: number;
  species: SpeciesConfig[];
  onClose: () => void;
  onSelectSpecies: (id: string) => void;
}

export function DayDetailPanel({
  day,
  month,
  portName,
  portLat,
  portLon,
  species,
  onClose,
  onSelectSpecies,
}: DayDetailPanelProps) {
  const { dayWeather, loading: weatherLoading } = useMarineWeather(portLat, portLon, day.date);
  const recommended = species.filter(
    (sp) => !isSpeciesClosedOn(sp, month, day.day) && sp.tide_suitability[day.tide_key] === "◎"
  );
  const closedList = species.filter((sp) => isSpeciesClosedOn(sp, month, day.day));

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer-panel"
        role="dialog"
        aria-label="날짜 상세 정보"
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 12, color: "#93c5fd" }}>{portName}</div>
            <h2 style={{ margin: "2px 0", fontSize: 20 }}>
              {day.date} (음 {day.lunar})
            </h2>
          </div>
          <button type="button" className="navy-btn" onClick={onClose}>
            닫기
          </button>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16, background: "#132642", padding: 12, borderRadius: 10 }}>
          <MoonIcon phase={day.moon_phase} size={24} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>
              {day.tide_name} · 조류 세기 {day.current_pct}%
            </div>
            <div style={{ fontSize: 12, color: "#cbd5e1" }}>
              {day.moon_event ? `천문: ${day.moon_event} · ` : ""}
              {day.holidays.length ? day.holidays.join(", ") : "특이 절기·공휴일 없음"}
            </div>
          </div>
        </div>

        <h3 style={{ fontSize: 14, color: "#93c5fd", marginBottom: 8 }}>조석 곡선 · 바다날씨 (만·간조)</h3>
        <TideCurveChart tides={day.tides} weatherDay={dayWeather} weatherLoading={weatherLoading} />
        <div style={{ display: "grid", gap: 6, marginBottom: 18 }}>
          {day.tides.map((t) => (
            <div
              key={t.datetime}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "rgba(19, 38, 66, 0.65)",
                padding: "7px 12px",
                borderRadius: 8,
                fontSize: 12.5,
              }}
            >
              <span style={{ fontWeight: 800, color: t.type === "high" ? "#fb7185" : "#60a5fa" }}>
                {t.type === "high" ? "▲ 만조(들물 끝)" : "▼ 간조(날물 끝)"} · {t.time}
              </span>
              <span>
                {t.level_cm}cm{" "}
                <strong style={{ color: t.type === "high" ? "#fda4af" : "#93c5fd" }}>
                  ({t.diff_cm === null ? "-" : t.diff_cm >= 0 ? `+${t.diff_cm}` : t.diff_cm}cm)
                </strong>
              </span>
            </div>
          ))}
        </div>

        <h3 style={{ fontSize: 14, color: "#4ade80", marginBottom: 8 }}>
          이날 추천 어종 ({recommended.length}종)
        </h3>
        <div style={{ display: "grid", gap: 6, marginBottom: 18 }}>
          {recommended.length === 0 ? (
            <div style={{ fontSize: 12, color: "#94a3b8" }}>최적(◎) 물때 어종이 없습니다.</div>
          ) : (
            recommended.map((sp) => (
              <button
                key={sp.id}
                type="button"
                className="navy-btn"
                style={{ textAlign: "left", display: "flex", justifyContent: "space-between" }}
                onClick={() => {
                  onSelectSpecies(sp.id);
                  onClose();
                }}
              >
                <span>
                  <strong>◎ {sp.name}</strong> <span style={{ color: "#94a3b8" }}>({sp.min_size})</span>
                </span>
                <span style={{ fontSize: 11, color: "#fcd34d" }}>{sp.best_time_hint}</span>
              </button>
            ))
          )}
        </div>

        <h3 style={{ fontSize: 14, color: "#fb7185", marginBottom: 8 }}>
          금어기 주의 어종 ({closedList.length}종)
        </h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {closedList.length === 0 ? (
            <span style={{ fontSize: 12, color: "#94a3b8" }}>금어기 해당 어종 없음</span>
          ) : (
            closedList.map((sp) => (
              <span key={sp.id} className="tag-closed-start">
                {sp.name} ({sp.closed_summary})
              </span>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
