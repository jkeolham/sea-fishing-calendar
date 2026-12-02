import type { PortInfo, SpeciesConfig } from "../types/calendar";

export type AppView = "calendar" | "matrix" | "closed";

interface TopControlBarProps {
  ports: PortInfo[];
  portId: string;
  onChangePort: (id: string) => void;
  year: number;
  month: number;
  minYear: number;
  maxYear: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  view: AppView;
  onChangeView: (v: AppView) => void;
  species: SpeciesConfig[];
  selectedSpeciesId: string | null;
  onChangeSpecies: (id: string | null) => void;
}

export function TopControlBar({
  ports,
  portId,
  onChangePort,
  year,
  month,
  minYear,
  maxYear,
  onPrevMonth,
  onNextMonth,
  onToday,
  view,
  onChangeView,
  species,
  selectedSpeciesId,
  onChangeSpecies,
}: TopControlBarProps) {
  const isAtMin = year <= minYear && month <= 1;
  const isAtMax = year >= maxYear && month >= 12;

  const groupedPorts = ports.reduce<Record<string, PortInfo[]>>((acc, p) => {
    (acc[p.region] ||= []).push(p);
    return acc;
  }, {});

  return (
    <nav className="top-bar" aria-label="달력 제어 바">
      <div className="top-bar-group">
        <span className="brand-badge">⚓ 바다낚시 조석달력</span>
        <select
          className="navy-select"
          aria-label="출조 항구 선택"
          value={portId}
          onChange={(e) => onChangePort(e.target.value)}
        >
          {Object.entries(groupedPorts).map(([region, list]) => (
            <optgroup key={region} label={region}>
              {list.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <select
          className="navy-select"
          aria-label="대상 어종 필터"
          value={selectedSpeciesId || ""}
          onChange={(e) => onChangeSpecies(e.target.value || null)}
        >
          <option value="">전체 어종 (필터 없음)</option>
          {species.map((sp) => (
            <option key={sp.id} value={sp.id}>
              {sp.name} ({sp.category})
            </option>
          ))}
        </select>
      </div>

      <div className="top-bar-group">
        <button type="button" className="navy-btn" onClick={onPrevMonth} disabled={isAtMin} aria-label="이전 달">
          ◀
        </button>
        <span className="month-label">
          {year}년 {month}월
        </span>
        <button type="button" className="navy-btn" onClick={onNextMonth} disabled={isAtMax} aria-label="다음 달">
          ▶
        </button>
        <button type="button" className="navy-btn" onClick={onToday}>
          오늘
        </button>
      </div>

      <div className="top-bar-group">
        <button
          type="button"
          className={`navy-btn ${view === "calendar" ? "active" : ""}`}
          onClick={() => onChangeView("calendar")}
        >
          조석 달력
        </button>
        <button
          type="button"
          className={`navy-btn ${view === "matrix" ? "active" : ""}`}
          onClick={() => onChangeView("matrix")}
        >
          어종별 물때표
        </button>
        <button
          type="button"
          className={`navy-btn ${view === "closed" ? "active" : ""}`}
          onClick={() => onChangeView("closed")}
        >
          금어기·금지체장
        </button>
      </div>
    </nav>
  );
}
