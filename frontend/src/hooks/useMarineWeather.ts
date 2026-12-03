import { useEffect, useState } from "react";
import type { DayWeather, HourlyWeather } from "../types/calendar";

const COMPASS_16 = [
  "북", "북북동", "북동", "동북동",
  "동", "동남동", "남동", "남남동",
  "남", "남남서", "남서", "서남서",
  "서", "서북서", "북서", "북북서",
];

export function compassLabel(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  return COMPASS_16[Math.round(norm / 22.5) % 16];
}

export function windArrowRotation(deg: number): number {
  // 기상 풍향(바람이 불어오는 방향) -> 불어가는 방향(+180도)
  return (deg + 180) % 360;
}

export function weatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 2) return "⛅";
  if (code <= 48) return "☁️";
  if (code <= 67 || (code >= 80 && code <= 82)) return "🌧️";
  if (code <= 77 || (code >= 85 && code <= 86)) return "🌨️";
  if (code >= 95) return "⛈️";
  return "⛅";
}

const weatherCache = new Map<string, Record<string, DayWeather>>();

export function clearWeatherCache() {
  weatherCache.clear();
}

export function usePortWeatherMap(lat?: number, lon?: number) {
  const [weatherMap, setWeatherMap] = useState<Record<string, DayWeather>>({});
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (lat === undefined || lon === undefined) {
      setWeatherMap({});
      return;
    }

    const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
    const cached = weatherCache.get(key);
    if (cached) {
      setWeatherMap(cached);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&hourly=wind_speed_10m,wind_direction_10m,temperature_2m,weather_code` +
      `&wind_speed_unit=ms&timezone=Asia%2FSeoul&forecast_days=14`;

    const marineUrl =
      `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}` +
      `&hourly=wave_height,sea_surface_temperature` +
      `&timezone=Asia%2FSeoul&forecast_days=7`;

    Promise.all([
      fetch(forecastUrl).then((r) => (r.ok ? r.json() : null)),
      fetch(marineUrl)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([fc, mar]) => {
        if (!active) return;
        const fHourly = fc?.hourly;
        if (!fHourly?.time) {
          setWeatherMap({});
          setLoading(false);
          return;
        }

        const marineMap = new Map<string, { wave: number | null; water: number | null }>();
        const mTimes: string[] = mar?.hourly?.time || [];
        const mWaves: Array<number | null> = mar?.hourly?.wave_height || [];
        const mWater: Array<number | null> = mar?.hourly?.sea_surface_temperature || [];
        mTimes.forEach((t, i) => {
          marineMap.set(t, {
            wave: mWaves[i] ?? null,
            water: mWater[i] ?? null,
          });
        });

        const byDate: Record<string, DayWeather> = {};
        const times: string[] = fHourly.time;
        times.forEach((t, i) => {
          const [dStr, hm] = t.split("T");
          const hr = parseInt((hm || "0").split(":")[0], 10);
          const mInfo = marineMap.get(t);
          const entry: HourlyWeather = {
            hour: hr,
            wind_speed_ms: Number(fHourly.wind_speed_10m?.[i] ?? 0),
            wind_dir_deg: Number(fHourly.wind_direction_10m?.[i] ?? 0),
            temp_c: Number(fHourly.temperature_2m?.[i] ?? 0),
            weather_code: Number(fHourly.weather_code?.[i] ?? 0),
            wave_height_m: mInfo?.wave ?? null,
            water_temp_c: mInfo?.water ?? null,
          };
          if (!byDate[dStr]) byDate[dStr] = { date: dStr, hours: [] };
          byDate[dStr].hours.push(entry);
        });

        weatherCache.set(key, byDate);
        setWeatherMap(byDate);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setWeatherMap({});
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [lat, lon]);

  return { weatherMap, loading };
}

export function useMarineWeather(lat?: number, lon?: number, dateStr?: string) {
  const { weatherMap, loading } = usePortWeatherMap(lat, lon);
  return {
    dayWeather: dateStr ? weatherMap[dateStr] || null : null,
    loading,
  };
}
