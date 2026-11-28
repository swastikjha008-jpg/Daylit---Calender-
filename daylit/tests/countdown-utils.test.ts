import { describe, expect, it } from "vitest";
import { getRemaining, isCountdownDone, sortCountdowns, syncLinkedCountdown, targetAtFor } from "@/lib/countdown-utils";
import type { Countdown } from "@/types/countdown";
import type { CalendarEvent } from "@/types/event";

const base: Countdown = {
  id: "a",
  title: "Exam",
  targetAt: "2026-12-01T00:00:00.000Z",
  timeZone: "UTC",
  eventId: null,
  color: "#0a84ff",
  isPinned: false,
  celebrationEffect: null,
  celebratedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};
const make = (over: Partial<Countdown>): Countdown => ({ ...base, ...over });

describe("getRemaining", () => {
  it("splits time into days, hours, minutes and seconds", () => {
    const now = Date.UTC(2026, 10, 27, 0, 0, 0);
    const target = now + ((4 * 24 + 12) * 3600 + 36 * 60 + 8) * 1000;
    expect(getRemaining(target, now)).toMatchObject({ days: 4, hours: 12, minutes: 36, seconds: 8, done: false });
  });
  it("never goes negative", () => {
    const r = getRemaining(1_000, 9_000_000);
    expect(r).toMatchObject({ total: 0, days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
  });
  it("is done exactly at the target", () => {
    expect(getRemaining(5000, 5000).done).toBe(true);
    expect(getRemaining(5001, 5000).done).toBe(false);
  });
  it("derives everything from the clock, so a long sleep is accurate on wake", () => {
    const target = Date.UTC(2026, 11, 1);
    const before = getRemaining(target, Date.UTC(2026, 10, 27, 12));
    const afterSleep = getRemaining(target, Date.UTC(2026, 10, 29, 12)); // two days later, no ticks in between
    expect(before.days - afterSleep.days).toBe(2);
  });
  it("treats an invalid target as finished", () => {
    expect(getRemaining(Number.NaN, 0).done).toBe(true);
  });
});

describe("targets and ordering", () => {
  it("makes a date-only target the start of that local day", () => {
    const d = new Date(targetAtFor("2026-12-25"));
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 11, 25, 0, 0]);
  });
  it("uses the time when there is one", () => {
    const d = new Date(targetAtFor("2026-12-25", "09:15"));
    expect([d.getHours(), d.getMinutes()]).toEqual([9, 15]);
  });
  it("sorts upcoming first (pinned, then soonest), finished last", () => {
    const now = Date.parse("2026-11-27T00:00:00Z");
    const list = [
      make({ id: "late", targetAt: "2026-12-30T00:00:00Z" }),
      make({ id: "past", targetAt: "2026-11-01T00:00:00Z" }),
      make({ id: "soon", targetAt: "2026-11-30T00:00:00Z" }),
      make({ id: "pinned", targetAt: "2027-02-01T00:00:00Z", isPinned: true }),
    ];
    expect(sortCountdowns(list, now).map((c) => c.id)).toEqual(["pinned", "soon", "late", "past"]);
  });
  it("detects expiry", () => {
    expect(isCountdownDone(base, Date.parse("2026-12-02T00:00:00Z"))).toBe(true);
    expect(isCountdownDone(base, Date.parse("2026-11-30T00:00:00Z"))).toBe(false);
  });
});

describe("syncLinkedCountdown", () => {
  const event: CalendarEvent = {
    id: "e1",
    title: "Final exam",
    description: null,
    date: "2999-05-04",
    startTime: "10:00",
    endTime: null,
    allDay: false,
    category: "Education",
    color: "#34c759",
    celebrationEffect: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
  it("follows the event's title, colour and moment", () => {
    const next = syncLinkedCountdown(make({ eventId: "e1" }), event, "2026-11-27T00:00:00.000Z");
    expect(next.title).toBe("Final exam");
    expect(next.color).toBe("#34c759");
    const t = new Date(next.targetAt);
    expect([t.getFullYear(), t.getMonth(), t.getDate(), t.getHours()]).toEqual([2999, 4, 4, 10]);
  });
  it("lets a finished countdown celebrate again when its event moves into the future", () => {
    const next = syncLinkedCountdown(make({ eventId: "e1", celebratedAt: "2026-01-02T00:00:00.000Z" }), event, "2026-11-27T00:00:00.000Z");
    expect(next.celebratedAt).toBeNull();
  });
  it("keeps celebratedAt when the moment didn't change", () => {
    const first = syncLinkedCountdown(make({ eventId: "e1" }), event, "x");
    const again = syncLinkedCountdown({ ...first, celebratedAt: "2030-01-01T00:00:00.000Z" }, event, "y");
    expect(again.celebratedAt).toBe("2030-01-01T00:00:00.000Z");
  });
});
