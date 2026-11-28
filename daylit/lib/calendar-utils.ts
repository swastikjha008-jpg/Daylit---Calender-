import type { CalendarMoment } from "@/types/calendar";
import type { Countdown } from "@/types/countdown";
import type { CalendarEvent } from "@/types/event";
import type { Note } from "@/types/note";
import type { Task } from "@/types/task";
import { parseDateKey, toDateKey } from "./date-utils";

/** Everything the calendar shows about one day, gathered once per data change. */
export interface DayInfo {
  events: CalendarEvent[];
  notes: number;
  pinnedNotes: number;
  tasksTotal: number;
  tasksDone: number;
  countdowns: number;
}

const emptyInfo = (): DayInfo => ({ events: [], notes: 0, pinnedNotes: 0, tasksTotal: 0, tasksDone: 0, countdowns: 0 });

export function buildDayIndex(sources: {
  events: ReadonlyMap<string, CalendarEvent[]>;
  notes: readonly Note[];
  tasks: readonly Task[];
  countdowns: readonly Countdown[];
}): Map<string, DayInfo> {
  const index = new Map<string, DayInfo>();
  const at = (key: string) => {
    let info = index.get(key);
    if (!info) index.set(key, (info = emptyInfo()));
    return info;
  };
  sources.events.forEach((list, key) => (at(key).events = list));
  for (const n of sources.notes) {
    const info = at(n.date);
    info.notes += 1;
    if (n.isPinned) info.pinnedNotes += 1;
  }
  for (const t of sources.tasks) {
    const info = at(t.date);
    info.tasksTotal += 1;
    if (t.completed) info.tasksDone += 1;
  }
  for (const c of sources.countdowns) at(toDateKey(new Date(c.targetAt))).countdowns += 1;
  return index;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Plain words for screen readers (appended to each day's label) and the mobile summary bar. */
export function describeDay(info: DayInfo | undefined): string {
  if (!info) return "";
  const parts: string[] = [];
  if (info.events.length) parts.push(plural(info.events.length, "event"));
  if (info.tasksTotal) parts.push(`${info.tasksDone} of ${plural(info.tasksTotal, "task")} done`);
  if (info.notes) parts.push(plural(info.notes, "note"));
  if (info.countdowns) parts.push(plural(info.countdowns, "countdown"));
  return parts.join(", ");
}

/** Events with a celebration become calendar moments for the upstream engine (it matches month + day + year). */
export function eventMoments(events: readonly CalendarEvent[]): CalendarMoment[] {
  const out: CalendarMoment[] = [];
  for (const e of events) {
    if (!e.celebrationEffect) continue;
    const p = parseDateKey(e.date);
    if (!p) continue;
    out.push({ month: p.m + 1, day: p.d, year: p.y, title: e.title, effect: e.celebrationEffect, color: e.color });
  }
  return out;
}
