import { isSpeciesClosedOn } from "../data/species";
import { weatherIcon } from "../hooks/useMarineWeather";
import type { DayData, DayWeather, SpeciesConfig } from "../types/calendar";
import { MoonIcon } from "./MoonIcon";

interface DayCellProps {
  day: DayData;
  month: number;
  weekday: number; // 0=Sun ... 6=Sat
  selectedSpecies: SpeciesConfig | null;
  weatherDay?: DayWeather | null;
  onSelect: (day: DayData) => void;
}

const PUBLIC_HOLIDAYS = new Set([
  "신정",
  "설날",
  "설날 연휴",
  "삼일절",
  "부처님오신날",
  "어린이날",
  "현충일",
  "광복절",
  "추석",
  "추석 연휴",
  "개천절",
  "한글날",
  "성탄절",
]);

function getBarColor(pct: number): string {
  if (pct >= 75) return "#f87171";
  if (pct >= 40) return "#fbbf24";
  return "#7dd3fc";
}

export function DayCell({ day, month, weekday, selectedSpecies, weatherDay, onSelect }: DayCellProps) {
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

  const isPublicHoliday = day.holidays.some((h) => PUBLIC_HOLIDAYS.has(h));
  const dayNumClass = weekday === 0 || isPublicHoliday ? "sun" : weekday === 6 ? "sat" : "";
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
            <MoonIcon phase={day.moon_phase} size={15} />
            <span>{day.tide_name}</span>
          </div>
          <div className="current-bar" title={`조류 세기 ${day.current_pct}%`}>
            <div
              className="current-bar-fill"
              style={{ width: `${Math.max(12, day.current_pct)}%`, background: getBarColor(day.current_pct) }}
            />
            <span className="current-bar-label">{pctLabel}</span>
          </div>
        </div>

        <div className="day-mid">
          {weatherDay && weatherDay.hours.length > 0 && (() => {
            const midday = weatherDay.hours.find((h) => h.hour === 12) || weatherDay.hours[Math.floor(weatherDay.hours.length / 2)];
            const maxW = Math.max(...weatherDay.hours.map((h) => h.wind_speed_ms));
            return (
              <span className={`tag-weather ${maxW >= 9 ? "warn" : ""}`} title={`풍속 최대 ${maxW.toFixed(1)}m/s · 기온 ${Math.round(midday.temp_c)}°C`}>
                {weatherIcon(midday.weather_code)} {maxW.toFixed(1)}m/s
                {midday.wave_height_m !== null ? ` · ${midday.wave_height_m.toFixed(1)}m` : ""}
              </span>
            );
          })()}
          {suitLabel && suitKind && <span className={`tag-suit ${suitKind}`}>{suitLabel}</span>}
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
            <div key={t.datetime} className="tide-col">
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
