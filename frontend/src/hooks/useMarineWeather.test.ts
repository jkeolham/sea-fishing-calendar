import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { clearWeatherCache, compassLabel, useMarineWeather, weatherIcon } from "./useMarineWeather";

describe("useMarineWeather", () => {
  beforeEach(() => {
    clearWeatherCache();
    vi.restoreAllMocks();
  });

  it("maps wind degrees to Korean compass labels and weather codes to icons", () => {
    expect(compassLabel(0)).toBe("북");
    expect(compassLabel(90)).toBe("동");
    expect(compassLabel(225)).toBe("남서");
    expect(weatherIcon(0)).toBe("☀️");
    expect(weatherIcon(61)).toBe("🌧️");
  });

  it("fetches forecast and marine data and indexes by date", async () => {
    const forecastPayload = {
      hourly: {
        time: ["2026-12-03T06:00", "2026-12-03T12:00"],
        wind_speed_10m: [4.8, 6.1],
        wind_direction_10m: [315, 330],
        temperature_2m: [5.2, 8.4],
        weather_code: [1, 3],
      },
    };
    const marinePayload = {
      hourly: {
        time: ["2026-12-03T06:00", "2026-12-03T12:00"],
        wave_height: [0.6, 0.8],
        sea_surface_temperature: [11.5, 11.7],
      },
    };

    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = String(input);
      if (url.includes("marine-api.open-meteo.com")) {
        return Promise.resolve(new Response(JSON.stringify(marinePayload), { status: 200 }));
      }
      return Promise.resolve(new Response(JSON.stringify(forecastPayload), { status: 200 }));
    });

    const { result } = renderHook(() => useMarineWeather(36.327, 126.503, "2026-12-03"));
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.dayWeather?.date).toBe("2026-12-03");
    expect(result.current.dayWeather?.hours).toHaveLength(2);
    expect(result.current.dayWeather?.hours[0].wind_speed_ms).toBe(4.8);
    expect(result.current.dayWeather?.hours[0].wave_height_m).toBe(0.6);
    expect(result.current.dayWeather?.hours[0].water_temp_c).toBe(11.5);
  });

  it("returns null gracefully when API fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Network down"));
    const { result } = renderHook(() => useMarineWeather(36.327, 126.503, "2026-12-03"));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.dayWeather).toBeNull();
  });
});
