import type { DayData, DayWeather, SpeciesConfig } from "../types/calendar";
import { DayCell } from "./DayCell";

interface CalendarGridProps {
  year: number;
  month: number;
  days: DayData[];
  selectedSpecies: SpeciesConfig | null;
  weatherMap?: Record<string, DayWeather>;
  onSelectDay: (day: DayData) => void;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function CalendarGrid({ year, month, days, selectedSpecies, weatherMap, onSelectDay }: CalendarGridProps) {
  const firstDow = new Date(year, month - 1, 1).getDay();
  const leadingBlanks = Array.from({ length: firstDow });

  return (
    <section aria-label="월간 조석 달력">
      <div className="weekday-row">
        {WEEKDAYS.map((w, idx) => (
          <div key={w} className={`weekday-pill ${idx === 0 ? "sun" : idx === 6 ? "sat" : ""}`}>
            {w}
          </div>
        ))}
      </div>

      <div className="calendar-grid">
        {leadingBlanks.map((_, i) => (
          <div key={`blank-${i}`} className="day-cell-empty" />
        ))}
        {days.map((d) => {
          const weekday = (firstDow + d.day - 1) % 7;
          return (
            <DayCell
              key={d.date}
              day={d}
              month={month}
              weekday={weekday}
              selectedSpecies={selectedSpecies}
              weatherDay={weatherMap?.[d.date] || null}
              onSelect={onSelectDay}
            />
          );
        })}
      </div>
    </section>
  );
}
