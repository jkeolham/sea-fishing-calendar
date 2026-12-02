import { isSpeciesClosedOn } from "../data/species";
import type { DayData, SpeciesConfig } from "../types/calendar";
import { MoonIcon } from "./MoonIcon";

interface DayCellProps {
  day: DayData;
  month: number;
  weekday: number; // 0=Sun ... 6=Sat
  selectedSpecies: SpeciesConfig | null;
  onSelect: (day: DayData) => void;
}

function getBarColor(pct: number): string {
  if (pct >= 75) return "#fb7185";
  if (pct >= 40) return "#fbbf24";
  return "#60a5fa";
}

export function DayCell({ day, month, weekday, selectedSpecies, onSelect }: DayCellProps) {
  let suitClass = "";
  let suitLabel: string | null = null;
  let suitKind: "best" | "good" | "closed" | null = null;

  if (selectedSpecies) {
    if (isSpeciesClosedOn(selectedSpecies, month, day.day)) {
      suitClass = "suit-closed";
      suitLabel = "금어기";
      suitKind = "closed";
    } else {
      const s = selectedSpecies.tide_suitability[day.tide_key];
      if (s === "◎") {
        suitClass = "suit-best";
        suitLabel = "◎ 최적";
        suitKind = "best";
      } else if (s === "○") {
        suitClass = "suit-good";
        suitLabel = "○ 좋음";
        suitKind = "good";
      }
    }
  }

  const dayNumClass = weekday === 0 ? "sun" : weekday === 6 ? "sat" : "";
  const pctLabel = day.current_pct >= 98 ? "최대" : day.current_pct <= 2 ? "최소" : `${day.current_pct}%`;

  return (
    <button type="button" className={`day-cell ${suitClass}`} onClick={() => onSelect(day)}>
      <div>
        <div className="day-top">
          <div className="day-num-wrap">
            <span className={`day-num ${dayNumClass}`}>{day.day}</span>
            <span className="day-lunar">음 {day.lunar}</span>
          </div>
          <div className="tide-badge-wrap">
            <MoonIcon phase={day.moon_phase} size={14} />
            <span>{day.tide_name}</span>
          </div>
          <div className="current-bar" title={`조류 세기 ${day.current_pct}%`}>
            <div
              className="current-bar-fill"
              style={{ width: `${Math.max(8, day.current_pct)}%`, background: getBarColor(day.current_pct) }}
            />
            <span className="current-bar-label">{pctLabel}</span>
          </div>
        </div>

        <div className="day-mid">
          {suitLabel && suitKind && <span className={`tag-suit ${suitKind}`}>{suitLabel}</span>}
          {day.holidays.map((h) => (
            <span key={h} className="tag-holiday">{h}</span>
          ))}
          {day.moon_event && <span className="tag-moon-evt">{day.moon_event}</span>}
          {day.closed_events.map((ce) => (
            <span
              key={`${ce.species_id}-${ce.kind}`}
              className={ce.kind === "start" ? "tag-closed-start" : "tag-closed-end"}
            >
              {ce.species_name} {ce.kind === "start" ? "금어기" : "해제"}
            </span>
          ))}
        </div>
      </div>

      <div className="day-tides">
        {day.tides.slice(0, 4).map((t) => {
          const sign = t.diff_cm === null ? "" : t.diff_cm >= 0 ? `▲${t.diff_cm}` : `▼${t.diff_cm}`;
          return (
            <div key={t.datetime}>
              <div className={`tide-col-time ${t.type}`}>{t.time}</div>
              <div className="tide-col-lvl">({t.level_cm})</div>
              <div className={`tide-col-diff ${t.type}`}>{sign || "-"}</div>
            </div>
          );
        })}
      </div>
    </button>
  );
}
