import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  daysBetween,
  getExpiryState,
  monthRange,
  parseDateOnly,
  toDateOnly,
  toTime,
} from "@/utils/date";

describe("date utilities", () => {
  it("slices ISO date-time without timezone shift", () => {
    expect(toDateOnly("2026-12-01T00:00:00.000000Z")).toBe("2026-12-01");
    expect(toDateOnly("2027-05-31")).toBe("2027-05-31");
    expect(toDateOnly(null)).toBe("");
  });

  it("normalizes departure time to HH:mm", () => {
    expect(toTime("08:00:00")).toBe("08:00");
    expect(toTime("14:30")).toBe("14:30");
    expect(toTime(null)).toBe("");
  });

  it("parses date-only string safely in local date", () => {
    const d = parseDateOnly("2026-12-01T00:00:00.000000Z");
    expect(d).not.toBeNull();
    expect(d?.getFullYear()).toBe(2026);
    expect(d?.getMonth()).toBe(11);
    expect(d?.getDate()).toBe(1);
    expect(parseDateOnly("invalid")).toBeNull();
  });

  it("builds month grid starting on Monday", () => {
    const grid = buildMonthGrid("2026-12");
    expect(grid.length % 7).toBe(0);
    // 2026-12-01 is Tuesday, so Monday is 2026-11-30
    expect(grid[0]?.ymd).toBe("2026-11-30");
    expect(monthRange("2026-12")).toEqual({
      from: "2026-12-01",
      to: "2026-12-31",
    });
  });

  it("computes expiry state accurately", () => {
    expect(getExpiryState("2026-11-26", "2026-11-27")).toBe("expired");
    expect(getExpiryState("2026-12-10", "2026-11-27")).toBe("soon");
    expect(getExpiryState("2027-02-01", "2026-11-27")).toBe("valid");
    expect(getExpiryState(null, "2026-11-27")).toBeNull();
  });

  it("counts inclusive calendar days between dates", () => {
    expect(daysBetween("2026-12-01", "2026-12-03")).toBe(3);
    expect(daysBetween("2026-12-01", "2026-12-01")).toBe(1);
  });
});
