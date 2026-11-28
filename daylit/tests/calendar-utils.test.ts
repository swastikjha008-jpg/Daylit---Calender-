import { describe, expect, it } from "vitest";
import { buildDayIndex, describeDay, eventMoments } from "@/lib/calendar-utils";
import type { CalendarEvent } from "@/types/event";

const ev = (over: Partial<CalendarEvent>): CalendarEvent => ({
  id: "e",
  title: "Party",
  description: null,
  date: "2026-12-05",
  startTime: null,
  endTime: null,
  allDay: true,
  category: "Birthday",
  color: "#ff7a45",
  celebrationEffect: null,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  ...over,
});

describe("day index", () => {
  it("gathers events, notes, tasks and countdowns per day", () => {
    const stamp = { createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z" };
    const index = buildDayIndex({
      events: new Map([["2026-12-05", [ev({})]]]),
      notes: [{ id: "n", date: "2026-12-05", title: "t", content: "", isPinned: true, ...stamp }],
      tasks: [
        { id: "a", date: "2026-12-05", title: "a", description: null, priority: "low", completed: true, completedAt: "x", order: 0, ...stamp },
        { id: "b", date: "2026-12-05", title: "b", description: null, priority: "low", completed: false, completedAt: null, order: 1, ...stamp },
      ],
      countdowns: [{ id: "c", title: "c", targetAt: new Date(2026, 11, 5, 9).toISOString(), timeZone: "UTC", eventId: null, color: "#ffffff", isPinned: false, celebrationEffect: null, celebratedAt: null, ...stamp }],
    });
    const day = index.get("2026-12-05");
    expect(day).toMatchObject({ notes: 1, pinnedNotes: 1, tasksTotal: 2, tasksDone: 1, countdowns: 1 });
    expect(day?.events).toHaveLength(1);
    expect(describeDay(day)).toBe("1 event, 1 of 2 tasks done, 1 note, 1 countdown");
    expect(describeDay(undefined)).toBe("");
  });
});

describe("eventMoments", () => {
  it("only turns events with a celebration into moments, pinned to their year", () => {
    const moments = eventMoments([ev({ id: "1", celebrationEffect: "balloons" }), ev({ id: "2" })]);
    expect(moments).toEqual([{ month: 12, day: 5, year: 2026, title: "Party", effect: "balloons", color: "#ff7a45" }]);
  });
});
