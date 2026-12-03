export interface TidePoint {
  datetime: string;
  time: string;
  type: "high" | "low";
  level_cm: number;
  diff_cm: number | null;
}

export interface ClosedEvent {
  species_id: string;
  species_name: string;
  kind: "start" | "end";
}

export interface DayData {
  date: string;
  day: number;
  lunar: string;
  tide_name: string;
  tide_key: string;
  current_pct: number;
  moon_phase: number;
  moon_event: string | null;
  holidays: string[];
  closed_events: ClosedEvent[];
  tides: TidePoint[];
}

export interface PortInfo {
  id: string;
  name: string;
  region: string;
  lat?: number;
  lon?: number;
}

export interface HourlyWeather {
  hour: number;
  wind_speed_ms: number;
  wind_dir_deg: number;
  temp_c: number;
  weather_code: number;
  wave_height_m: number | null;
  water_temp_c: number | null;
}

export interface DayWeather {
  date: string;
  hours: HourlyWeather[];
}

export interface CalendarMonthData {
  port: PortInfo;
  year: number;
  month: number;
  is_estimated: boolean;
  summary: {
    sari_days: number[];
    jogeum_days: number[];
  };
  days: DayData[];
}

export interface ClosedSeason {
  start_mm: number;
  start_dd: number;
  end_mm: number;
  end_dd: number;
  label: string;
  note: string;
}

export type Suitability = "◎" | "○" | "△";

export interface SpeciesConfig {
  id: string;
  name: string;
  category: string;
  closed_seasons: ClosedSeason[];
  closed_summary: string;
  min_size: string;
  tide_suitability: Record<string, Suitability>;
  best_time_hint: string;
}

export interface ManifestData {
  start_year: number;
  end_year: number;
  ports: PortInfo[];
  species: SpeciesConfig[];
}
