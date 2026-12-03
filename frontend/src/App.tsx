import { useMemo, useState } from "react";
import { CalendarGrid } from "./components/CalendarGrid";
import { CalendarHeader } from "./components/CalendarHeader";
import { DayDetailPanel } from "./components/DayDetailPanel";
import { SpeciesDashboard } from "./components/SpeciesDashboard";
import { TopControlBar, type AppView } from "./components/TopControlBar";
import { applyTideSystem, type TideSystem } from "./data/tideSystem";
import { useCalendarData, useManifest } from "./hooks/useCalendarData";
import { usePortWeatherMap } from "./hooks/useMarineWeather";
import type { DayData } from "./types/calendar";
import { ClosedSeasonView } from "./views/ClosedSeasonView";
import { TideMatrixView } from "./views/TideMatrixView";

export default function App() {
  const now = new Date();
  const initialYear = Math.min(2030, Math.max(2025, now.getFullYear()));
  const initialMonth = now.getMonth() + 1;

  const { manifest, error: manifestError } = useManifest();
  const [portId, setPortId] = useState("boryeong");
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [view, setView] = useState<AppView>("calendar");
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<DayData | null>(null);
  const [tideSystem, setTideSystem] = useState<TideSystem>(() => {
    try {
      const saved = localStorage.getItem("tide_system");
      return saved === "8sari" ? "8sari" : "7sari";
    } catch {
      return "7sari";
    }
  });

  const handleChangeTideSystem = (sys: TideSystem) => {
    setTideSystem(sys);
    try {
      localStorage.setItem("tide_system", sys);
    } catch {
      // ignore storage errors
    }
  };

  const { data: rawData, loading, error, reload } = useCalendarData(portId, year, month);
  const data = useMemo(() => (rawData ? applyTideSystem(rawData, tideSystem) : null), [rawData, tideSystem]);

  const ports = manifest?.ports || [{ id: "boryeong", name: "보령(대천항)", region: "서해권", lat: 36.327, lon: 126.503 }];
  const currentPort = ports.find((p) => p.id === portId) || ports[0];
  const { weatherMap } = usePortWeatherMap(currentPort?.lat, currentPort?.lon);
  const species = manifest?.species || [];
  const minYear = manifest?.start_year || 2025;
  const maxYear = manifest?.end_year || 2030;

  const selectedSpecies = species.find((s) => s.id === selectedSpeciesId) || null;

  const handlePrevMonth = () => {
    if (year <= minYear && month <= 1) return;
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (year >= maxYear && month >= 12) return;
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const t = new Date();
    setYear(Math.min(maxYear, Math.max(minYear, t.getFullYear())));
    setMonth(t.getMonth() + 1);
  };

  const toggleSpecies = (id: string) => {
    setSelectedSpeciesId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="app-shell">
      <div className="container">
        <TopControlBar
          ports={ports}
          portId={portId}
          onChangePort={setPortId}
          year={year}
          month={month}
          minYear={minYear}
          maxYear={maxYear}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onToday={handleToday}
          view={view}
          onChangeView={setView}
          species={species}
          selectedSpeciesId={selectedSpeciesId}
          onChangeSpecies={setSelectedSpeciesId}
          tideSystem={tideSystem}
          onChangeTideSystem={handleChangeTideSystem}
        />

        {manifestError && (
          <div className="est-banner" style={{ marginBottom: 12 }}>
            매니페스트 로드 오류: {manifestError}
          </div>
        )}

        {view === "calendar" && (
          <>
            {loading && (
              <div className="appendix-card" style={{ textAlign: "center", padding: 48 }}>
                조석 데이터를 불러오는 중...
              </div>
            )}

            {error && !loading && (
              <div className="appendix-card" style={{ textAlign: "center", padding: 48 }}>
                <p style={{ color: "#fb7185", marginBottom: 12 }}>{error}</p>
                <button type="button" className="navy-btn" onClick={reload}>
                  다시 시도
                </button>
              </div>
            )}

            {data && !loading && (
              <>
                <CalendarHeader data={data} />
                <CalendarGrid
                  year={data.year}
                  month={data.month}
                  days={data.days}
                  selectedSpecies={selectedSpecies}
                  weatherMap={weatherMap}
                  onSelectDay={setSelectedDay}
                />
                <section className="species-section-panel" aria-label="당월 금어기 및 금지체장 요약">
                  <div className="species-section-title">
                    <span>어종별 금어기 · 금지체장 ({data.month}월 기준)</span>
                    <span className="species-section-hint">카드를 클릭하면 달력에 적합도(◎/○)와 금어기가 표시됩니다</span>
                  </div>
                  <SpeciesDashboard
                    species={species}
                    month={data.month}
                    selectedSpeciesId={selectedSpeciesId}
                    onToggleSpecies={toggleSpecies}
                  />
                </section>
                <footer style={{ marginTop: 14, fontSize: 11, color: "#94a3b8", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <span>
                    ▲ 만조(들물 끝) · ▼ 간조(날물 끝) · 칸 안: 시각 / (조위 cm) / 직전 대비 고저차(cm) · 막대 = 월 내 상대 조류세기(%)
                  </span>
                  <span>조석 기준: 바다타임(badatime.com) · 2028~2030년은 천문 조석 모델 추정치 포함</span>
                </footer>
              </>
            )}
          </>
        )}

        {view === "matrix" && (
          <TideMatrixView
            species={species}
            tideSystem={tideSystem}
            onSelectSpecies={(id) => {
              setSelectedSpeciesId(id);
              setView("calendar");
            }}
          />
        )}

        {view === "closed" && <ClosedSeasonView species={species} />}

        {selectedDay && data && (
          <DayDetailPanel
            day={selectedDay}
            month={data.month}
            portName={data.port.name}
            portLat={currentPort?.lat}
            portLon={currentPort?.lon}
            species={species}
            onClose={() => setSelectedDay(null)}
            onSelectSpecies={(id) => setSelectedSpeciesId(id)}
          />
        )}
      </div>
    </div>
  );
}
