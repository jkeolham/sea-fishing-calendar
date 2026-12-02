import { useState } from "react";
import type { SpeciesConfig } from "../types/calendar";

interface ClosedSeasonViewProps {
  species: SpeciesConfig[];
}

export function ClosedSeasonView({ species }: ClosedSeasonViewProps) {
  const [query, setQuery] = useState("");
  const [onlyClosed, setOnlyClosed] = useState(false);

  const filtered = species.filter((sp) => {
    const matchText = sp.name.includes(query.trim()) || sp.category.includes(query.trim());
    const matchClosed = !onlyClosed || sp.closed_seasons.length > 0;
    return matchText && matchClosed;
  });

  return (
    <section className="appendix-card">
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 18 }}>어종별 금어기 · 금지체장 일람표</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#94a3b8" }}>
            수산자원관리법 시행령 기준 (지자체·시도지사 별도 고시 기간이 있는 어종은 출조 전 반드시 재확인하세요)
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            type="text"
            className="navy-select"
            placeholder="어종명 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <label style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={onlyClosed}
              onChange={(e) => setOnlyClosed(e.target.checked)}
            />
            금어기 있는 어종만
          </label>
        </div>
      </div>

      <table className="appendix-table">
        <thead>
          <tr>
            <th className="left">어종</th>
            <th>분류</th>
            <th className="left">금어기 (포획·채취 금지)</th>
            <th className="left">금지체장 (이하 금지)</th>
            <th className="left">비고</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((sp) => {
            const hasClosed = sp.closed_seasons.length > 0;
            const note = sp.closed_seasons.map((c) => c.note).filter(Boolean).join(" / ") || "-";
            return (
              <tr key={sp.id}>
                <td className="left" style={{ fontWeight: 800 }}>
                  {sp.name}
                </td>
                <td>{sp.category}</td>
                <td className="left" style={{ color: hasClosed ? "#fb7185" : "#94a3b8", fontWeight: hasClosed ? 700 : 400 }}>
                  {sp.closed_summary}
                </td>
                <td className="left" style={{ color: "#93c5fd" }}>
                  {sp.min_size}
                </td>
                <td className="left" style={{ color: "#cbd5e1" }}>
                  {note}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
