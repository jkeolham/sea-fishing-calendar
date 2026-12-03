import { TIDE_COLUMNS } from "../data/species";
import type { TideSystem } from "../data/tideSystem";
import type { SpeciesConfig } from "../types/calendar";

interface TideMatrixViewProps {
  species: SpeciesConfig[];
  tideSystem?: TideSystem;
  onSelectSpecies: (id: string) => void;
}

export function TideMatrixView({ species, tideSystem = "7sari", onSelectSpecies }: TideMatrixViewProps) {
  return (
    <section className="appendix-card">
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18 }}>어종별 낚시하기 좋은 물때 매트릭스</h2>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#94a3b8" }}>
          {tideSystem === "7sari" ? "7물 사리(바다타임 표준 · 조금→무시→1물)" : "8물 사리(서해식 · 조금→1물~14물)"} 기준 · ◎ 최적 / ○ 좋음 / △ 보통 · 어종을 클릭하면 달력 필터로 이동합니다.
        </p>
      </div>

      <table className="appendix-table">
        <thead>
          <tr>
            <th className="left">어종</th>
            {TIDE_COLUMNS.map((col) => {
              const label = col.key === "musi" ? (tideSystem === "7sari" ? "무시" : "14물") : col.label;
              return <th key={col.key}>{label}</th>;
            })}
            <th className="left">권장 시간대</th>
          </tr>
        </thead>
        <tbody>
          {species.map((sp) => (
            <tr key={sp.id} style={{ cursor: "pointer" }} onClick={() => onSelectSpecies(sp.id)}>
              <td className="left" style={{ fontWeight: 800, color: "#fbbf24" }}>
                {sp.name}
              </td>
              {TIDE_COLUMNS.map((col) => {
                const v = sp.tide_suitability[col.key] || "△";
                const color = v === "◎" ? "#4ade80" : v === "○" ? "#60a5fa" : "#64748b";
                return (
                  <td key={col.key} style={{ color, fontWeight: v === "◎" ? 900 : 500 }}>
                    {v}
                  </td>
                );
              })}
              <td className="left" style={{ color: "#cbd5e1" }}>
                {sp.best_time_hint}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
