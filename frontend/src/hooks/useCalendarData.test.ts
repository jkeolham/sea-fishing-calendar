import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { buildDataUrl, useCalendarData } from "./useCalendarData";

describe("useCalendarData", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("builds subpath-safe URLs using BASE_URL", () => {
    expect(buildDataUrl("boryeong/2027-06.json", "/sea-fishing-calendar/")).toBe(
      "/sea-fishing-calendar/data/boryeong/2027-06.json"
    );
    expect(buildDataUrl("manifest.json", "./")).toBe("./data/manifest.json");
  });

  it("returns error when fetching fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("Not Found", { status: 404 })
    );
    const { result } = renderHook(() => useCalendarData("boryeong", 2027, 6));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeTruthy();
    expect(result.current.data).toBeNull();
  });

  it("loads calendar month json successfully", async () => {
    const mockData = {
      port: { id: "boryeong", name: "보령(대천항)", region: "서해권" },
      year: 2027,
      month: 6,
      is_estimated: false,
      summary: { sari_days: [5], jogeum_days: [12] },
      days: [],
    };
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify(mockData), { status: 200 })
    );
    const { result } = renderHook(() => useCalendarData("boryeong", 2027, 6));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
    expect(result.current.data?.port.id).toBe("boryeong");
  });
});
