import { describe, expect, it } from "vitest";
import {
  addDaysToKey,
  dateFromKey,
  dateKeyFromParts,
  daysInMonth,
  diffInDays,
  isLeapYear,
  isValidDateKey,
  isValidTime,
  parseDateKey,
  relativeDayLabel,
  toDateKey,
} from "@/lib/date-utils";

describe("leap years and month lengths", () => {
  it("knows which years are leap years", () => {
    expect([2024, 2028, 2000].every(isLeapYear)).toBe(true);
    expect([2023, 2025, 1900, 2100].some(isLeapYear)).toBe(false);
  });
  it("gives every month the right length", () => {
    const lengths = Array.from({ length: 12 }, (_, m) => daysInMonth(2025, m));
    expect(lengths).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(2100, 1)).toBe(28);
  });
});

describe("local date keys", () => {
  it("formats from the local calendar date, never UTC", () => {
    // 23:30 local is still "today" locally even where UTC has already moved on
    expect(toDateKey(new Date(2026, 10, 27, 23, 30))).toBe("2026-11-27");
    expect(toDateKey(new Date(2026, 0, 1, 0, 5))).toBe("2026-01-01");
  });
  it("pads and round-trips", () => {
    expect(dateKeyFromParts(2026, 2, 5)).toBe("2026-03-05");
    expect(parseDateKey("2026-03-05")).toEqual({ y: 2026, m: 2, d: 5 });
  });
  it("rejects dates that don't exist", () => {
    for (const bad of ["2026-02-30", "2026-13-01", "2026-00-10", "2026-1-1", "nope", "", null, 20260101]) {
      expect(isValidDateKey(bad)).toBe(false);
    }
    expect(isValidDateKey("2024-02-29")).toBe(true);
    expect(isValidDateKey("2025-02-29")).toBe(false);
  });
  it("builds local Dates, with or without a time", () => {
    const d = dateFromKey("2026-12-25", "18:45");
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 11, 25, 18, 45]);
    const start = dateFromKey("2026-12-25");
    expect([start.getHours(), start.getMinutes()]).toEqual([0, 0]);
  });
  it("moves across month and year ends", () => {
    expect(addDaysToKey("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysToKey("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDaysToKey("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("counts whole days and labels them", () => {
    expect(diffInDays("2026-11-27", "2026-11-30")).toBe(3);
    expect(diffInDays("2026-03-28", "2026-03-30")).toBe(2); // across a DST change in many zones
    expect(relativeDayLabel("2026-11-27", "2026-11-27")).toBe("Today");
    expect(relativeDayLabel("2026-11-28", "2026-11-27")).toBe("Tomorrow");
    expect(relativeDayLabel("2026-12-05", "2026-11-27")).toBe("In 8 days");
  });
  it("validates times", () => {
    expect(["00:00", "09:30", "23:59"].every(isValidTime)).toBe(true);
    expect(["24:00", "9:30", "12:60", "", "ab:cd"].some(isValidTime)).toBe(false);
  });
});
