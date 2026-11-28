import { describe, expect, it } from "vitest";
import {
  hasErrors,
  isCalendarEvent,
  isCountdown,
  isNote,
  isTask,
  sanitizePreferences,
  validateCountdownDraft,
  validateEventDraft,
  validateNoteDraft,
  validateTaskDraft,
  type EventDraft,
} from "@/lib/validation";
import { DEFAULT_PREFERENCES } from "@/lib/constants";

const draft: EventDraft = {
  title: "Dentist",
  description: "",
  date: "2026-12-01",
  startTime: "09:00",
  endTime: "10:00",
  allDay: false,
  category: "Personal",
  color: "#0a84ff",
  celebrationEffect: null,
};

describe("event validation", () => {
  it("accepts a good event", () => expect(hasErrors(validateEventDraft(draft))).toBe(false));
  it("rejects empty and whitespace titles", () => {
    expect(validateEventDraft({ ...draft, title: "" }).title).toBeTruthy();
    expect(validateEventDraft({ ...draft, title: "   " }).title).toBeTruthy();
  });
  it("rejects an end before the start", () => {
    expect(validateEventDraft({ ...draft, startTime: "10:00", endTime: "09:59" }).endTime).toMatch(/earlier/);
  });
  it("allows an end equal to the start", () => {
    expect(hasErrors(validateEventDraft({ ...draft, startTime: "10:00", endTime: "10:00" }))).toBe(false);
  });
  it("needs a start when there is an end", () => {
    expect(validateEventDraft({ ...draft, startTime: "", endTime: "10:00" }).startTime).toBeTruthy();
  });
  it("ignores times on all-day events", () => {
    expect(hasErrors(validateEventDraft({ ...draft, allDay: true, startTime: "99:99", endTime: "" }))).toBe(false);
  });
  it("rejects impossible dates and bad colours", () => {
    expect(validateEventDraft({ ...draft, date: "2026-02-30" }).date).toBeTruthy();
    expect(validateEventDraft({ ...draft, color: "red" }).color).toBeTruthy();
  });
});

describe("task, note and countdown validation", () => {
  it("rejects empty task titles", () => {
    expect(validateTaskDraft({ title: " ", description: "", priority: "low" }).title).toBeTruthy();
    expect(hasErrors(validateTaskDraft({ title: "Buy milk", description: "", priority: "low" }))).toBe(false);
  });
  it("needs a note to say something", () => {
    expect(hasErrors(validateNoteDraft({ title: "", content: "  " }))).toBe(true);
    expect(hasErrors(validateNoteDraft({ title: "Idea", content: "" }))).toBe(false);
  });
  const ms = (d: string, t: string) => new Date(`${d}T${t || "00:00"}:00`).getTime();
  const now = new Date("2026-11-27T12:00:00").getTime();
  it("validates countdown targets", () => {
    const ok = { title: "Launch", date: "2026-12-25", time: "", color: "#ff7a45" };
    expect(hasErrors(validateCountdownDraft(ok, ms, now))).toBe(false);
    expect(validateCountdownDraft({ ...ok, date: "2026-11-01" }, ms, now).date).toMatch(/future/);
    expect(validateCountdownDraft({ ...ok, title: "" }, ms, now).title).toBeTruthy();
    expect(validateCountdownDraft({ ...ok, date: "2026-02-31" }, ms, now).date).toBeTruthy();
    expect(validateCountdownDraft({ ...ok, time: "25:00" }, ms, now).time).toBeTruthy();
  });
});

describe("stored record guards", () => {
  const event = { ...draft, id: "1", description: null, startTime: "09:00", endTime: null, createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z" };
  it("accepts well-formed records and rejects damaged ones", () => {
    expect(isCalendarEvent(event)).toBe(true);
    expect(isCalendarEvent({ ...event, date: "2026-13-40" })).toBe(false);
    expect(isCalendarEvent({ ...event, celebrationEffect: "lasers" })).toBe(false);
    expect(isCalendarEvent({ ...event, category: "Nope" })).toBe(false);
    expect(isCalendarEvent(null)).toBe(false);
    expect(isCalendarEvent("event")).toBe(false);
  });
  it("guards notes, tasks and countdowns", () => {
    const stamp = { createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z" };
    expect(isNote({ id: "n", date: "2026-01-01", title: "", content: "x", isPinned: false, ...stamp })).toBe(true);
    expect(isNote({ id: "n", date: "2026-01-01", title: "", content: 5, isPinned: false, ...stamp })).toBe(false);
    const task = { id: "t", date: "2026-01-01", title: "x", description: null, priority: "low", completed: false, completedAt: null, order: 0, ...stamp };
    expect(isTask(task)).toBe(true);
    expect(isTask({ ...task, priority: "urgent" })).toBe(false);
    expect(isTask({ ...task, order: Number.NaN })).toBe(false);
    const cd = { id: "c", title: "x", targetAt: "2026-12-01T00:00:00Z", timeZone: "UTC", eventId: null, color: "#ffffff", isPinned: false, celebrationEffect: "fireworks", celebratedAt: null, ...stamp };
    expect(isCountdown(cd)).toBe(true);
    expect(isCountdown({ ...cd, targetAt: "later" })).toBe(false);
  });
});

describe("sanitizePreferences", () => {
  it("falls back to defaults for junk", () => {
    expect(sanitizePreferences(null)).toEqual(DEFAULT_PREFERENCES);
    expect(sanitizePreferences("x")).toEqual(DEFAULT_PREFERENCES);
  });
  it("keeps valid fields and fixes invalid ones", () => {
    const p = sanitizePreferences({ theme: "dark", volume: 7, weekStart: 9, hour12: "yes", showSeconds: false });
    expect(p).toMatchObject({ theme: "dark", volume: 1, weekStart: 0, hour12: true, showSeconds: false });
  });
});
