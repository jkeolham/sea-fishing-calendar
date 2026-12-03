import { describe, it, expect } from "vitest";
import { resolveTideInfo } from "./tideSystem";

describe("resolveTideInfo", () => {
  it("computes 7-sari (badatime standard with musi) correctly", () => {
    expect(resolveTideInfo("10.23", "7sari")).toEqual({ tide_name: "조금", tide_key: "jogeum" });
    expect(resolveTideInfo("10.24", "7sari")).toEqual({ tide_name: "무시", tide_key: "musi" });
    expect(resolveTideInfo("10.25", "7sari")).toEqual({ tide_name: "1물", tide_key: "1" });
    expect(resolveTideInfo("10.27", "7sari")).toEqual({ tide_name: "3물", tide_key: "3" });
    expect(resolveTideInfo("11.1", "7sari")).toEqual({ tide_name: "7물", tide_key: "7" });
    expect(resolveTideInfo("11.7", "7sari")).toEqual({ tide_name: "13물", tide_key: "13" });
  });

  it("computes 8-sari (without musi, 14-mul) correctly", () => {
    expect(resolveTideInfo("10.23", "8sari")).toEqual({ tide_name: "조금", tide_key: "jogeum" });
    expect(resolveTideInfo("10.24", "8sari")).toEqual({ tide_name: "1물", tide_key: "1" });
    expect(resolveTideInfo("10.27", "8sari")).toEqual({ tide_name: "4물", tide_key: "4" });
    expect(resolveTideInfo("11.1", "8sari")).toEqual({ tide_name: "8물", tide_key: "8" });
    expect(resolveTideInfo("11.7", "8sari")).toEqual({ tide_name: "14물", tide_key: "musi" });
  });
});
