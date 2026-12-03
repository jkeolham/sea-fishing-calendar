import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DayCell } from "./DayCell";
import type { DayData, SpeciesConfig } from "../types/calendar";

const sampleDay: DayData = {
  date: "2027-06-16",
  day: 16,
  lunar: "5.12",
  tide_name: "4물",
  tide_key: "4",
  current_pct: 43,
  moon_phase: 0.41,
  moon_event: null,
  holidays: [],
  closed_events: [],
  tides: [
    { datetime: "2027-06-16 01:13", time: "01:13", type: "low", level_cm: 92, diff_cm: -155 },
    { datetime: "2027-06-16 06:59", time: "06:59", type: "high", level_cm: 211, diff_cm: 119 },
    { datetime: "2027-06-16 13:01", time: "13:01", type: "low", level_cm: 51, diff_cm: -160 },
    { datetime: "2027-06-16 19:59", time: "19:59", type: "high", level_cm: 261, diff_cm: 210 },
  ],
};

const gwangeo: SpeciesConfig = {
  id: "gwangeo",
  name: "광어",
  category: "저서/어초",
  closed_seasons: [],
  closed_summary: "금어기 없음",
  min_size: "금지체장 35cm↓",
  tide_suitability: { "4": "◎" },
  best_time_hint: "들물·날물 초입",
};

const jukkumi: SpeciesConfig = {
  id: "jukkumi",
  name: "쭈꾸미",
  category: "두족류",
  closed_seasons: [{ start_mm: 5, start_dd: 11, end_mm: 8, end_dd: 31, label: "5/11~8/31", note: "전국" }],
  closed_summary: "5/11~8/31",
  min_size: "제한 없음",
  tide_suitability: { "4": "○" },
  best_time_hint: "만조 전후",
};

describe("DayCell", () => {
  it("renders lunar date, tide name, current pct, and 4 tide columns", () => {
    const onSelect = vi.fn();
    render(<DayCell day={sampleDay} month={6} weekday={3} selectedSpecies={null} onSelect={onSelect} />);
    expect(screen.getByText("16")).toBeInTheDocument();
    expect(screen.getByText("음 5.12")).toBeInTheDocument();
    expect(screen.getByText("4물")).toBeInTheDocument();
    expect(screen.getByText("43%")).toBeInTheDocument();
    expect(screen.getByText("▲119")).toBeInTheDocument();
    expect(screen.getByText("▼-155")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button"));
    expect(onSelect).toHaveBeenCalledWith(sampleDay);
  });

  it("highlights best suitability when species filter is active", () => {
    const { container } = render(
      <DayCell day={sampleDay} month={6} weekday={3} selectedSpecies={gwangeo} onSelect={() => {}} />
    );
    expect(container.querySelector(".day-cell")).toHaveClass("suit-best");
    expect(screen.getByText("◎ 최적")).toBeInTheDocument();
  });

  it("marks closed season when selected species is closed on that day", () => {
    const { container } = render(
      <DayCell day={sampleDay} month={6} weekday={3} selectedSpecies={jukkumi} onSelect={() => {}} />
    );
    expect(container.querySelector(".day-cell")).toHaveClass("suit-closed");
    expect(screen.getByText("금어기")).toBeInTheDocument();
  });

  it("colors public holiday date red without rendering holiday name text in cell", () => {
    const holidayDay: DayData = {
      ...sampleDay,
      date: "2026-12-25",
      day: 25,
      holidays: ["성탄절"],
    };
    const { container } = render(
      <DayCell day={holidayDay} month={12} weekday={5} selectedSpecies={null} onSelect={() => {}} />
    );
    expect(container.querySelector(".day-num")).toHaveClass("sun");
    expect(screen.queryByText("성탄절")).not.toBeInTheDocument();
  });

  it("renders only weather icon and wind speed badge when weatherDay is provided", () => {
    render(
      <DayCell
        day={sampleDay}
        month={6}
        weekday={3}
        selectedSpecies={null}
        weatherDay={{
          date: "2027-06-16",
          hours: [
            { hour: 12, wind_speed_ms: 5.4, wind_dir_deg: 270, temp_c: 21, weather_code: 0, wave_height_m: 0.7, water_temp_c: 18 },
          ],
        }}
        onSelect={() => {}}
      />
    );
    expect(screen.getByText("☀️ 5.4m/s")).toBeInTheDocument();
    expect(screen.queryByText(/0\.7m/)).not.toBeInTheDocument();
  });
});
