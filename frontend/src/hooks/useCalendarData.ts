import { useCallback, useEffect, useState } from "react";
import type { CalendarMonthData, ManifestData } from "../types/calendar";

export function buildDataUrl(relativePath: string, baseUrl: string = import.meta.env.BASE_URL): string {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const cleanRel = relativePath.replace(/^\/+/, "");
  return `${normalizedBase}data/${cleanRel}`;
}

export function useManifest() {
  const [manifest, setManifest] = useState<ManifestData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(buildDataUrl("manifest.json"))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ManifestData>;
      })
      .then((json) => {
        if (active) setManifest(json);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "매니페스트 로드 실패");
      });
    return () => {
      active = false;
    };
  }, []);

  return { manifest, error };
}

export function useCalendarData(portId: string, year: number, month: number) {
  const [data, setData] = useState<CalendarMonthData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const reload = useCallback(() => setReloadTick((t) => t + 1), []);

  useEffect(() => {
    if (!portId) return;
    let active = true;
    setLoading(true);
    setError(null);

    const mm = String(month).padStart(2, "0");
    fetch(buildDataUrl(`${portId}/${year}-${mm}.json`))
      .then((res) => {
        if (!res.ok) throw new Error(`조석 데이터를 불러올 수 없습니다 (HTTP ${res.status})`);
        return res.json() as Promise<CalendarMonthData>;
      })
      .then((json) => {
        if (active) {
          setData(json);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setData(null);
          setError(err instanceof Error ? err.message : "데이터 로드 실패");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [portId, year, month, reloadTick]);

  return { data, loading, error, reload };
}
