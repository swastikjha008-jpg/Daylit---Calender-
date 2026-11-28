import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { countdownStore, createCountdown, markCountdownCelebrated, saveCountdown, toggleCountdownPin, useCountdowns } from "@/hooks/use-countdowns";
import { useTodayKey } from "@/hooks/use-clock";
import { createEvent, deleteEvent, eventsStore, saveEvent, useEvents } from "@/hooks/use-events";
import { createNote, deleteNote, notesStore, saveNote, toggleNotePin, useNotes } from "@/hooks/use-notes";
import { preferencesStore, updatePreferences, resetPreferences, usePreferences } from "@/hooks/use-preferences";
import { createTask, deleteTask, moveTask, moveTasksToDate, tasksStore, toggleTask, useTasks } from "@/hooks/use-tasks";
import { DEFAULT_PREFERENCES } from "@/lib/constants";
import { createMemoryStorage, setStorageAdapter, storageStatus } from "@/lib/storage";
import type { EventInput } from "@/types/event";

const stores = [eventsStore, notesStore, tasksStore, countdownStore, preferencesStore];
let mem: ReturnType<typeof createMemoryStorage>;
const reloadAll = () => stores.forEach((s) => s.reload());

beforeEach(() => {
  storageStatus.reset();
  mem = createMemoryStorage();
  setStorageAdapter(mem);
  reloadAll();
});
afterEach(() => {
  vi.useRealTimers();
  setStorageAdapter(undefined);
});

const input = (over: Partial<EventInput> = {}): EventInput => ({
  title: "Dentist",
  description: null,
  date: "2999-05-04",
  startTime: "10:00",
  endTime: "11:00",
  allDay: false,
  category: "Personal",
  color: "#0a84ff",
  celebrationEffect: null,
  ...over,
});

describe("events", () => {
  it("creates, edits and deletes, grouped and sorted by day", () => {
    const { result } = renderHook(() => useEvents());
    act(() => {
      createEvent(input({ title: "Lunch", startTime: "12:30" }));
      createEvent(input({ title: "Standup", startTime: "09:00" }));
      createEvent(input({ title: "Holiday", allDay: true, startTime: null, endTime: null }));
    });
    expect(result.current.byDate.get("2999-05-04")?.map((e) => e.title)).toEqual(["Holiday", "Standup", "Lunch"]);
    const id = result.current.events[0].id;
    act(() => void saveEvent(id, input({ title: "Late lunch", startTime: "13:00" })));
    expect(result.current.events.find((e) => e.id === id)?.title).toBe("Late lunch");
    act(() => deleteEvent(id));
    expect(result.current.events).toHaveLength(2);
  });

  it("restores events after a refresh", () => {
    createEvent(input());
    stores.forEach((s) => s.reload());
    const { result } = renderHook(() => useEvents());
    expect(result.current.events.map((e) => e.title)).toEqual(["Dentist"]);
  });
});

describe("event-linked countdowns", () => {
  it("creates a countdown with the event and keeps it in sync when the event changes", () => {
    const event = createEvent(input(), { countdown: true });
    const [linked] = countdownStore.getSnapshot();
    expect(linked.eventId).toBe(event.id);
    expect(linked.title).toBe("Dentist");

    saveEvent(event.id, input({ title: "Root canal", date: "2999-06-01", startTime: "08:30", color: "#ff3b30" }), { countdown: true });
    const [synced] = countdownStore.getSnapshot();
    expect(synced).toMatchObject({ id: linked.id, title: "Root canal", color: "#ff3b30" });
    const t = new Date(synced.targetAt);
    expect([t.getFullYear(), t.getMonth(), t.getDate(), t.getHours(), t.getMinutes()]).toEqual([2999, 5, 1, 8, 30]);
  });

  it("adds and removes the countdown when the switch is flipped on an existing event", () => {
    const event = createEvent(input());
    expect(countdownStore.getSnapshot()).toHaveLength(0);
    saveEvent(event.id, input(), { countdown: true });
    expect(countdownStore.getSnapshot()).toHaveLength(1);
    saveEvent(event.id, input(), { countdown: false });
    expect(countdownStore.getSnapshot()).toHaveLength(0);
  });

  it("deletes the countdown with the event only when asked, otherwise keeps it standalone", () => {
    const a = createEvent(input({ title: "A" }), { countdown: true });
    const b = createEvent(input({ title: "B" }), { countdown: true });
    deleteEvent(a.id, "delete");
    deleteEvent(b.id, "keep");
    const left = countdownStore.getSnapshot();
    expect(left).toHaveLength(1);
    expect(left[0]).toMatchObject({ title: "B", eventId: null });
  });
});

describe("notes", () => {
  it("supports several notes per day, pinning, editing and deleting", () => {
    const { result } = renderHook(() => useNotes());
    let first = "";
    act(() => {
      first = createNote("2026-12-01", { title: "One", content: "a" }).id;
      createNote("2026-12-01", { title: "Two", content: "b" });
    });
    expect(result.current.byDate.get("2026-12-01")).toHaveLength(2);
    act(() => toggleNotePin(first));
    expect(result.current.byDate.get("2026-12-01")?.[0].id).toBe(first);
    act(() => saveNote(first, { title: " One!  ", content: "changed" }));
    expect(result.current.notes.find((n) => n.id === first)).toMatchObject({ title: "One!", content: "changed", isPinned: true });
    act(() => deleteNote(first));
    expect(result.current.notes).toHaveLength(1);
  });
});

describe("tasks", () => {
  it("adds in order, completes, reorders and renumbers", () => {
    const { result } = renderHook(() => useTasks());
    let ids: string[] = [];
    act(() => {
      ids = ["a", "b", "c"].map((t) => createTask("2026-12-01", { title: t, description: null, priority: "medium" }).id);
    });
    expect(result.current.byDate.get("2026-12-01")?.map((t) => t.title)).toEqual(["a", "b", "c"]);
    act(() => moveTask(ids[2], "up"));
    expect(result.current.byDate.get("2026-12-01")?.map((t) => t.title)).toEqual(["a", "c", "b"]);
    expect(result.current.byDate.get("2026-12-01")?.map((t) => t.order)).toEqual([0, 1, 2]);
    act(() => moveTask(ids[0], "up")); // already first: nothing happens
    expect(result.current.byDate.get("2026-12-01")?.[0].title).toBe("a");
    act(() => toggleTask(ids[0]));
    expect(result.current.tasks.find((t) => t.id === ids[0])).toMatchObject({ completed: true });
    expect(result.current.tasks.find((t) => t.id === ids[0])?.completedAt).toBeTruthy();
    act(() => toggleTask(ids[0]));
    expect(result.current.tasks.find((t) => t.id === ids[0])).toMatchObject({ completed: false, completedAt: null });
    act(() => deleteTask(ids[1]));
    expect(result.current.tasks).toHaveLength(2);
  });

  it("moves unfinished tasks to the end of another day", () => {
    const { result } = renderHook(() => useTasks());
    act(() => {
      createTask("2026-12-02", { title: "already there", description: null, priority: "low" });
      const a = createTask("2026-12-01", { title: "a", description: null, priority: "low" });
      createTask("2026-12-01", { title: "b", description: null, priority: "low" });
      moveTasksToDate([a.id], "2026-12-02");
    });
    expect(result.current.byDate.get("2026-12-02")?.map((t) => t.title)).toEqual(["already there", "a"]);
    expect(result.current.byDate.get("2026-12-01")?.map((t) => t.title)).toEqual(["b"]);
  });
});

describe("countdowns", () => {
  const base = { title: "Launch", targetAt: new Date(2999, 0, 1).toISOString(), color: "#ff7a45", isPinned: false, celebrationEffect: "fireworks" as const };

  it("stores absolute targets, pins and edits", () => {
    const { result } = renderHook(() => useCountdowns());
    let id = "";
    act(() => void (id = createCountdown(base).id));
    expect(result.current[0]).toMatchObject({ eventId: null, celebratedAt: null, timeZone: expect.any(String) });
    act(() => toggleCountdownPin(id));
    expect(result.current[0].isPinned).toBe(true);
  });

  it("remembers completion so a celebration can't repeat, and re-arms when the target moves", () => {
    const { id } = createCountdown(base);
    markCountdownCelebrated(id, "2030-01-01T00:00:00.000Z");
    markCountdownCelebrated(id, "2031-01-01T00:00:00.000Z"); // second call is ignored
    expect(countdownStore.getSnapshot()[0].celebratedAt).toBe("2030-01-01T00:00:00.000Z");
    saveCountdown(id, { ...base, targetAt: new Date(3000, 0, 1).toISOString() });
    expect(countdownStore.getSnapshot()[0].celebratedAt).toBeNull();
  });

  it("keeps everything across a refresh", () => {
    createCountdown(base);
    stores.forEach((s) => s.reload());
    expect(countdownStore.getSnapshot()).toHaveLength(1);
  });
});

describe("preferences", () => {
  it("applies changes at once and persists them", () => {
    const { result } = renderHook(() => usePreferences());
    expect(result.current.preferences).toEqual(DEFAULT_PREFERENCES);
    act(() => updatePreferences({ theme: "dark", hour12: false, showSeconds: false, volume: 0.3, weekStart: 1 }));
    expect(result.current.preferences).toMatchObject({ theme: "dark", hour12: false, showSeconds: false, volume: 0.3, weekStart: 1 });
    preferencesStore.reload();
    expect(preferencesStore.getSnapshot()).toMatchObject({ theme: "dark", hour12: false, weekStart: 1 });
  });
  it("resets to defaults", () => {
    updatePreferences({ theme: "light", soundEnabled: false });
    resetPreferences();
    expect(preferencesStore.getSnapshot()).toEqual(DEFAULT_PREFERENCES);
  });
  it("repairs a half-broken saved object", () => {
    mem.setItem(preferencesStore.key, JSON.stringify({ v: 1, data: { theme: "neon", volume: "loud", hour12: false } }));
    preferencesStore.reload();
    expect(preferencesStore.getSnapshot()).toMatchObject({ theme: "system", volume: 0.8, hour12: false });
  });
});

describe("the shared clock", () => {
  it("moves today forward at local midnight, and not before", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 27, 23, 59, 57));
    const { result } = renderHook(() => useTodayKey());
    expect(result.current).toBe("2026-11-27");
    act(() => void vi.advanceTimersByTime(2000));
    expect(result.current).toBe("2026-11-27");
    act(() => void vi.advanceTimersByTime(2000));
    expect(result.current).toBe("2026-11-28");
  });

  it("catches up after the device sleeps (timers frozen, clock moved on)", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 27, 23, 0, 0));
    const { result } = renderHook(() => useTodayKey());
    expect(result.current).toBe("2026-11-27");
    vi.setSystemTime(new Date(2026, 10, 28, 7, 0, 0)); // the laptop slept all night; no ticks fired
    act(() => void window.dispatchEvent(new Event("focus")));
    expect(result.current).toBe("2026-11-28");
  });

  it("stops its timer when nothing is subscribed", () => {
    vi.useFakeTimers();
    const { unmount } = renderHook(() => useTodayKey());
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
