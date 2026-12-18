import { describe, expect, it } from "vitest";
import {
  MISSING,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPercent,
  formatRWF,
  formatShortDate,
} from "./formatters";

describe("dates", () => {
  it("writes dates the en-GB way", () => {
    expect(formatDate("2026-12-02T09:00:00Z")).toBe("2 Dec 2026");
    expect(formatShortDate("2026-12-03T09:00:00Z")).toBe("3 Dec");
  });

  it("uses Kigali time, not UTC or the viewer's time zone", () => {
    // 23:30 UTC on 2 Dec is 01:30 on 3 Dec in Kigali (UTC+2).
    expect(formatDate("2026-12-02T23:30:00Z")).toBe("3 Dec 2026");
    expect(formatDateTime("2026-12-02T12:30:00Z")).toBe("2 Dec, 14:30");
    expect(formatDateTime("2026-12-02T22:05:00Z")).toBe("3 Dec, 00:05");
  });

  it("shows an em dash for a missing or unreadable date", () => {
    expect(formatDate(null)).toBe(MISSING);
    expect(formatDate(undefined)).toBe(MISSING);
    expect(formatDate("not a date")).toBe(MISSING);
  });
});

describe("numbers and money", () => {
  it("groups thousands with commas", () => {
    expect(formatNumber(1250000)).toBe("1,250,000");
    expect(formatNumber(null)).toBe(MISSING);
  });

  it("BR-MON-1: writes RWF as whole francs with the code first", () => {
    expect(formatRWF(1250000)).toBe("RWF 1,250,000");
    expect(formatRWF(0)).toBe("RWF 0");
    expect(formatRWF(-4500)).toBe("-RWF 4,500");
  });

  it("BR-MON-1: refuses a fractional amount instead of rounding it", () => {
    expect(formatRWF(1250000.5)).toBe(MISSING);
    expect(formatRWF(Number.NaN)).toBe(MISSING);
    expect(formatRWF(undefined)).toBe(MISSING);
  });

  it("rounds percentages and handles an empty total", () => {
    expect(formatPercent(9, 10)).toBe("90%");
    expect(formatPercent(2, 3)).toBe("67%");
    expect(formatPercent(0, 0)).toBe(MISSING);
    expect(formatPercent(0, 0, "100%")).toBe("100%");
  });
});
