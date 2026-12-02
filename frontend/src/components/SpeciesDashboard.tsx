import { getMonthClosedLabel, isSpeciesClosedInMonth } from "../data/species";
import type { SpeciesConfig } from "../types/calendar";

interface SpeciesDashboardProps {
  species: SpeciesConfig[];
  month: number;
  selectedSpeciesId: string | null;
  onToggleSpecies: (id: string) => void;
}

export function SpeciesDashboard({
  species,
  month,
  selectedSpeciesId,
  onToggleSpecies,
}: SpeciesDashboardProps) {
  return (
    <div className="species-mini-grid" aria-label="어종별 금어기 및 금지체장 요약">
      {species.map((sp) => {
        const closed = isSpeciesClosedInMonth(sp, month);
        const selected = selectedSpeciesId === sp.id;
        return (
          <button
            key={sp.id}
            type="button"
            className={`species-mini-card ${closed ? "closed" : ""} ${selected ? "selected" : ""}`}
            onClick={() => onToggleSpecies(sp.id)}
            title={`${sp.name} 필터 토글 (권장: ${sp.best_time_hint})`}
          >
            <div className="species-mini-name">{sp.name}</div>
            <div className="species-mini-closed">{getMonthClosedLabel(sp, month)}</div>
            <div className="species-mini-size">{sp.min_size}</div>
          </button>
        );
      })}
    </div>
  );
}
