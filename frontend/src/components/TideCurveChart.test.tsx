import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TideCurveChart, interpolateTideLevel } from "./TideCurveChart";
import type { DayWeather, TidePoint } from "../types/calendar";

const sampleTides: TidePoint[] = [
  { datetime: "2026-12-05 06:25", time: "06:25", type: "low", level_cm: 130, diff_cm: -351 },
  { datetime: "2026-12-05 12:31", time: "12:31", type: "high", level_cm: 521, diff_cm: 391 },
  { datetime: "2026-12-05 19:08", time: "19:08", type: "low", level_cm: 172, diff_cm: -349 },
];

describe("TideCurveChart", () => {
  it("interpolates exact levels at tide extrema and smooth midpoint", () => {
    const lowMin = 6 * 60 + 25;
    const highMin = 12 * 60 + 31;
    expect(interpolateTideLevel(sampleTides, lowMin)).toBe(130);
    expect(interpolateTideLevel(sampleTides, highMin)).toBe(521);

    const midMin = Math.round((lowMin + highMin) / 2);
    const midVal = interpolateTideLevel(sampleTides, midMin);
    expect(midVal).toBeGreaterThan(300);
    expect(midVal).toBeLessThan(350);

    // 00:00 ~ 00:30 경계에서도 급격한 점프 없이 연속 보간
    const m0 = interpolateTideLevel(sampleTides, 0);
    const m15 = interpolateTideLevel(sampleTides, 15);
    expect(Math.abs(m0 - m15)).toBeLessThan(30);
  });

  it("renders SVG tide curve, time labels, and daily tide range badge", () => {
    const { container } = render(<TideCurveChart tides={sampleTides} />);
    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelectorAll("path").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("06:25").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("12:31").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("19:08").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("최대 조차 391cm")).toBeInTheDocument();
  });

  it("handles empty tides gracefully", () => {
    render(<TideCurveChart tides={[]} />);
    expect(screen.getByText("표시할 조석 데이터가 없습니다.")).toBeInTheDocument();
  });

  it("renders marine weather strip and water temp when weatherDay is provided", () => {
    const weatherDay: DayWeather = {
      date: "2026-12-05",
      hours: [
        { hour: 3, wind_speed_ms: 4.2, wind_dir_deg: 315, temp_c: 4.5, weather_code: 0, wave_height_m: 0.5, water_temp_c: 11.4 },
        { hour: 9, wind_speed_ms: 5.5, wind_dir_deg: 330, temp_c: 7.2, weather_code: 2, wave_height_m: 0.7, water_temp_c: 11.6 },
        { hour: 15, wind_speed_ms: 6.1, wind_dir_deg: 340, temp_c: 9.0, weather_code: 1, wave_height_m: 0.8, water_temp_c: 11.8 },
        { hour: 21, wind_speed_ms: 4.0, wind_dir_deg: 300, temp_c: 5.1, weather_code: 0, wave_height_m: 0.4, water_temp_c: 11.5 },
      ],
    };
    render(<TideCurveChart tides={sampleTides} weatherDay={weatherDay} />);
    expect(screen.getByTestId("tide-scroll-container")).toBeInTheDocument();
    expect(screen.getByText(/수온 11\.6°C/)).toBeInTheDocument();
    expect(screen.getByText(/최대 6\.1m\/s/)).toBeInTheDocument();
    expect(screen.getByText(/파고 0\.8m/)).toBeInTheDocument();
    expect(screen.getByText("09시")).toBeInTheDocument();
  });
});
