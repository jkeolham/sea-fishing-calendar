import type { CalendarMonthData, DayData } from "../types/calendar";

export type TideSystem = "7sari" | "8sari";

const LABELS_7SARI: Array<{ tide_name: string; tide_key: string }> = [
  { tide_name: "조금", tide_key: "jogeum" },
  { tide_name: "무시", tide_key: "musi" },
  { tide_name: "1물", tide_key: "1" },
  { tide_name: "2물", tide_key: "2" },
  { tide_name: "3물", tide_key: "3" },
  { tide_name: "4물", tide_key: "4" },
  { tide_name: "5물", tide_key: "5" },
  { tide_name: "6물", tide_key: "6" },
  { tide_name: "7물", tide_key: "7" },
  { tide_name: "8물", tide_key: "8" },
  { tide_name: "9물", tide_key: "9" },
  { tide_name: "10물", tide_key: "10" },
  { tide_name: "11물", tide_key: "11" },
  { tide_name: "12물", tide_key: "12" },
  { tide_name: "13물", tide_key: "13" },
];

const LABELS_8SARI: Array<{ tide_name: string; tide_key: string }> = [
  { tide_name: "1물", tide_key: "1" },
  { tide_name: "2물", tide_key: "2" },
  { tide_name: "3물", tide_key: "3" },
  { tide_name: "4물", tide_key: "4" },
  { tide_name: "5물", tide_key: "5" },
  { tide_name: "6물", tide_key: "6" },
  { tide_name: "7물", tide_key: "7" },
  { tide_name: "8물", tide_key: "8" },
  { tide_name: "9물", tide_key: "9" },
  { tide_name: "10물", tide_key: "10" },
  { tide_name: "11물", tide_key: "11" },
  { tide_name: "12물", tide_key: "12" },
  { tide_name: "13물", tide_key: "13" },
  { tide_name: "14물", tide_key: "musi" },
  { tide_name: "조금", tide_key: "jogeum" },
];

export function resolveTideInfo(lunar: string, system: TideSystem): { tide_name: string; tide_key: string } {
  const parts = lunar.split(".");
  const lDay = parseInt(parts[1] || "1", 10) || 1;
  if (system === "7sari") {
    const idx = (((lDay - 8) % 15) + 15) % 15;
    return LABELS_7SARI[idx];
  }
  const idx = (((lDay - 9) % 15) + 15) % 15;
  return LABELS_8SARI[idx];
}

export function applyTideSystem(data: CalendarMonthData, system: TideSystem): CalendarMonthData {
  const sariKeys = system === "7sari" ? new Set(["6", "7", "8"]) : new Set(["7", "8", "9"]);
  const sari_days: number[] = [];
  const jogeum_days: number[] = [];

  const days: DayData[] = data.days.map((d) => {
    const { tide_name, tide_key } = resolveTideInfo(d.lunar, system);
    if (sariKeys.has(tide_key)) sari_days.push(d.day);
    if (tide_key === "jogeum") jogeum_days.push(d.day);
    return { ...d, tide_name, tide_key };
  });

  return {
    ...data,
    summary: { sari_days, jogeum_days },
    days,
  };
}
