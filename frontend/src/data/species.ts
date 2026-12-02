import type { SpeciesConfig } from "../types/calendar";

export const TIDE_COLUMNS = [
  { key: "jogeum", label: "조금" },
  { key: "musi", label: "14물(무시)" },
  { key: "1", label: "1물" },
  { key: "2", label: "2물" },
  { key: "3", label: "3물" },
  { key: "4", label: "4물" },
  { key: "5", label: "5물" },
  { key: "6", label: "6물" },
  { key: "7", label: "7물" },
  { key: "8", label: "8물" },
  { key: "9", label: "9물" },
  { key: "10", label: "10물" },
  { key: "11", label: "11물" },
  { key: "12", label: "12물" },
  { key: "13", label: "13물" },
] as const;

export function isSpeciesClosedOn(sp: SpeciesConfig, month: number, day: number): boolean {
  const mmdd = month * 100 + day;
  for (const cs of sp.closed_seasons) {
    const start = cs.start_mm * 100 + cs.start_dd;
    const end = cs.end_mm * 100 + cs.end_dd;
    if (start <= end) {
      if (mmdd >= start && mmdd <= end) return true;
    } else {
      if (mmdd >= start || mmdd <= end) return true;
    }
  }
  return false;
}

export function isSpeciesClosedInMonth(sp: SpeciesConfig, month: number): boolean {
  for (const cs of sp.closed_seasons) {
    if (cs.start_mm <= cs.end_mm) {
      if (month >= cs.start_mm && month <= cs.end_mm) return true;
    } else {
      if (month >= cs.start_mm || month <= cs.end_mm) return true;
    }
  }
  return false;
}

export function getMonthClosedLabel(sp: SpeciesConfig, month: number): string {
  for (const cs of sp.closed_seasons) {
    const inMonth =
      cs.start_mm <= cs.end_mm
        ? month >= cs.start_mm && month <= cs.end_mm
        : month >= cs.start_mm || month <= cs.end_mm;
    if (!inMonth) continue;
    const isFull =
      (month > cs.start_mm || (month === cs.start_mm && cs.start_dd === 1)) &&
      (month < cs.end_mm || (month === cs.end_mm && cs.end_dd >= 28));
    if (cs.start_mm > cs.end_mm) {
      if (month === cs.start_mm && cs.start_dd === 1) return "금어기 전체";
      if (month === cs.end_mm && cs.end_dd >= 28) return "금어기 전체";
    }
    if (isFull) return "금어기 전체";
    const sDay = month === cs.start_mm ? cs.start_dd : 1;
    const eDay = month === cs.end_mm ? cs.end_dd : 31;
    return `금어기 ${sDay}~${eDay}일`;
  }
  return "금어기 없음";
}
