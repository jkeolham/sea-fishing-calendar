import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import App from "./App";

const mockManifest = {
  start_year: 2025,
  end_year: 2030,
  ports: [{ id: "boryeong", name: "보령(대천항)", region: "서해권" }],
  species: [
    {
      id: "gwangeo",
      name: "광어",
      category: "저서/어초",
      closed_seasons: [],
      closed_summary: "금어기 없음",
      min_size: "금지체장 35cm↓",
      tide_suitability: { "4": "◎", jogeum: "○", musi: "△", "1": "○", "2": "◎", "3": "◎", "5": "◎", "6": "○", "7": "△", "8": "△", "9": "○", "10": "◎", "11": "◎", "12": "○", "13": "△" },
      best_time_hint: "들물·날물 초입",
    },
    {
      id: "jukkumi",
      name: "쭈꾸미",
      category: "두족류",
      closed_seasons: [{ start_mm: 5, start_dd: 11, end_mm: 8, end_dd: 31, label: "5/11~8/31", note: "전국" }],
      closed_summary: "5/11~8/31",
      min_size: "제한 없음",
      tide_suitability: { "4": "○", jogeum: "◎", musi: "◎", "1": "◎", "2": "◎", "3": "○", "5": "△", "6": "△", "7": "△", "8": "△", "9": "△", "10": "○", "11": "○", "12": "◎", "13": "◎" },
      best_time_hint: "만조 전후",
    },
  ],
};

const mockMonth = {
  port: { id: "boryeong", name: "보령(대천항)", region: "서해권" },
  year: 2026,
  month: 12,
  is_estimated: false,
  summary: { sari_days: [5], jogeum_days: [12] },
  days: [
    {
      date: "2026-12-01",
      day: 1,
      lunar: "10.23",
      tide_name: "조금",
      tide_key: "jogeum",
      current_pct: 45,
      moon_phase: 0.72,
      moon_event: null,
      holidays: [],
      closed_events: [],
      tides: [
        { datetime: "2026-12-01 01:13", time: "01:13", type: "low", level_cm: 92, diff_cm: -155 },
        { datetime: "2026-12-01 06:59", time: "06:59", type: "high", level_cm: 211, diff_cm: 119 },
      ],
    },
    {
      date: "2026-12-02",
      day: 2,
      lunar: "10.24",
      tide_name: "무시",
      tide_key: "musi",
      current_pct: 50,
      moon_phase: 0.75,
      moon_event: null,
      holidays: [],
      closed_events: [],
      tides: [],
    },
  ],
};

describe("App integration", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(globalThis, "fetch").mockImplementation((input) => {
      const url = String(input);
      if (url.includes("manifest.json")) {
        return Promise.resolve(new Response(JSON.stringify(mockManifest), { status: 200 }));
      }
      return Promise.resolve(new Response(JSON.stringify(mockMonth), { status: 200 }));
    });
  });

  it("opens DayDetailPanel on day click and switches appendix views", async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText("음 10.23")).toBeInTheDocument());

    const calendarSection = screen.getByRole("region", { name: "월간 조석 달력" });
    const speciesSection = screen.getByRole("region", { name: "당월 금어기 및 금지체장 요약" });
    expect(calendarSection.compareDocumentPosition(speciesSection) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    fireEvent.click(screen.getByText("음 10.23").closest("button")!);
    expect(screen.getByRole("dialog", { name: "날짜 상세 정보" })).toBeInTheDocument();
    expect(screen.getByText("만조 전후")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "어종별 물때표" }));
    expect(screen.getByText("어종별 낚시하기 좋은 물때 매트릭스")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "금어기·금지체장" }));
    expect(screen.getByText(/수산자원관리법 시행령 기준/)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("어종명 검색..."), { target: { value: "쭈꾸미" } });
    expect(screen.getByText("5/11~8/31")).toBeInTheDocument();
    expect(screen.queryByText("금지체장 35cm↓")).not.toBeInTheDocument();
  });

  it("defaults to 7-sari and switches to 8-sari on toggle", async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText("무시")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: "8물 사리" }));
    expect(screen.queryByText("무시")).not.toBeInTheDocument();
    expect(screen.getByText("1물")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "7물 사리" }));
    expect(screen.getByText("무시")).toBeInTheDocument();
  });
});
