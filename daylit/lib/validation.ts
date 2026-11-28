import type { CalendarEffect } from "@/types/calendar";
import type { Countdown } from "@/types/countdown";
import { EVENT_CATEGORIES, type CalendarEvent, type EventCategory } from "@/types/event";
import type { Note } from "@/types/note";
import type { Preferences } from "@/types/preferences";
import { TASK_PRIORITIES, type Task, type TaskPriority } from "@/types/task";
import { DEFAULT_PREFERENCES, EFFECT_VALUES, MAX_TEXT_LENGTH, MAX_TITLE_LENGTH } from "./constants";
import { isValidDateKey, isValidTime } from "./date-utils";

export type Errors<K extends string = string> = Partial<Record<K, string>>;

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === "string";
const isIso = (x: unknown): x is string => isStr(x) && !Number.isNaN(new Date(x).getTime());
const isNullable = <T>(x: unknown, test: (v: unknown) => v is T): x is T | null => x === null || test(x);
export const isHexColor = (x: unknown): x is string => isStr(x) && /^#[0-9a-fA-F]{6}$/.test(x);
export const isEffect = (x: unknown): x is CalendarEffect => EFFECT_VALUES.includes(x as CalendarEffect);
export const isCategory = (x: unknown): x is EventCategory => EVENT_CATEGORIES.includes(x as EventCategory);
export const isPriority = (x: unknown): x is TaskPriority => TASK_PRIORITIES.includes(x as TaskPriority);

// ───────────── stored records: used to validate everything read back from LocalStorage ─────────────

export function isCalendarEvent(x: unknown): x is CalendarEvent {
  return (
    isRecord(x) &&
    isStr(x.id) &&
    x.id.length > 0 &&
    isStr(x.title) &&
    isNullable(x.description, isStr) &&
    isValidDateKey(x.date) &&
    isNullable(x.startTime, isValidTime) &&
    isNullable(x.endTime, isValidTime) &&
    typeof x.allDay === "boolean" &&
    isCategory(x.category) &&
    isHexColor(x.color) &&
    isNullable(x.celebrationEffect, isEffect) &&
    isIso(x.createdAt) &&
    isIso(x.updatedAt)
  );
}

export function isNote(x: unknown): x is Note {
  return (
    isRecord(x) &&
    isStr(x.id) &&
    x.id.length > 0 &&
    isValidDateKey(x.date) &&
    isStr(x.title) &&
    isStr(x.content) &&
    typeof x.isPinned === "boolean" &&
    isIso(x.createdAt) &&
    isIso(x.updatedAt)
  );
}

export function isTask(x: unknown): x is Task {
  return (
    isRecord(x) &&
    isStr(x.id) &&
    x.id.length > 0 &&
    isValidDateKey(x.date) &&
    isStr(x.title) &&
    isNullable(x.description, isStr) &&
    isPriority(x.priority) &&
    typeof x.completed === "boolean" &&
    isNullable(x.completedAt, isIso) &&
    typeof x.order === "number" &&
    Number.isFinite(x.order) &&
    isIso(x.createdAt) &&
    isIso(x.updatedAt)
  );
}

export function isCountdown(x: unknown): x is Countdown {
  return (
    isRecord(x) &&
    isStr(x.id) &&
    x.id.length > 0 &&
    isStr(x.title) &&
    isIso(x.targetAt) &&
    isStr(x.timeZone) &&
    isNullable(x.eventId, isStr) &&
    isHexColor(x.color) &&
    typeof x.isPinned === "boolean" &&
    isNullable(x.celebrationEffect, isEffect) &&
    isNullable(x.celebratedAt, isIso) &&
    isIso(x.createdAt) &&
    isIso(x.updatedAt)
  );
}

/** Keeps every valid field of a stored preferences object and falls back to defaults for the rest. */
export function sanitizePreferences(raw: unknown): Preferences {
  const d = DEFAULT_PREFERENCES;
  if (!isRecord(raw)) return { ...d };
  const bool = (v: unknown, fb: boolean) => (typeof v === "boolean" ? v : fb);
  return {
    theme: raw.theme === "light" || raw.theme === "dark" || raw.theme === "system" ? raw.theme : d.theme,
    soundEnabled: bool(raw.soundEnabled, d.soundEnabled),
    volume: typeof raw.volume === "number" && Number.isFinite(raw.volume) ? Math.min(1, Math.max(0, raw.volume)) : d.volume,
    celebrationAutoplay: bool(raw.celebrationAutoplay, d.celebrationAutoplay),
    weekStart: raw.weekStart === 1 ? 1 : raw.weekStart === 0 ? 0 : d.weekStart,
    hour12: bool(raw.hour12, d.hour12),
    showSeconds: bool(raw.showSeconds, d.showSeconds),
    showCompletedTasks: bool(raw.showCompletedTasks, d.showCompletedTasks),
  };
}

// ───────────── form drafts: what the dialogs submit ─────────────

export interface EventDraft {
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  category: EventCategory;
  color: string;
  celebrationEffect: CalendarEffect | null;
}
export type EventErrors = Errors<"title" | "description" | "date" | "startTime" | "endTime" | "color">;

export function validateEventDraft(d: EventDraft): EventErrors {
  const e: EventErrors = {};
  const title = d.title.trim();
  if (!title) e.title = "Give your event a title.";
  else if (title.length > MAX_TITLE_LENGTH) e.title = `Keep the title under ${MAX_TITLE_LENGTH} characters.`;
  if (d.description.length > MAX_TEXT_LENGTH) e.description = "That description is too long.";
  if (!isValidDateKey(d.date)) e.date = "Choose a valid date.";
  if (!isHexColor(d.color)) e.color = "Choose a colour.";
  if (!d.allDay) {
    if (d.startTime && !isValidTime(d.startTime)) e.startTime = "Enter a valid start time.";
    if (d.endTime && !isValidTime(d.endTime)) e.endTime = "Enter a valid end time.";
    if (d.endTime && !d.startTime) e.startTime = "Add a start time or clear the end time.";
    if (!e.startTime && !e.endTime && d.startTime && d.endTime && d.endTime < d.startTime) {
      e.endTime = "The end time can't be earlier than the start time.";
    }
  }
  return e;
}

export interface TaskDraft {
  title: string;
  description: string;
  priority: TaskPriority;
}
export type TaskErrors = Errors<"title" | "description">;
export function validateTaskDraft(d: TaskDraft): TaskErrors {
  const e: TaskErrors = {};
  const title = d.title.trim();
  if (!title) e.title = "Give your task a title.";
  else if (title.length > MAX_TITLE_LENGTH) e.title = `Keep the title under ${MAX_TITLE_LENGTH} characters.`;
  if (d.description.length > MAX_TEXT_LENGTH) e.description = "That description is too long.";
  return e;
}

export interface NoteDraft {
  title: string;
  content: string;
}
export type NoteErrors = Errors<"title" | "content">;
export function validateNoteDraft(d: NoteDraft): NoteErrors {
  const e: NoteErrors = {};
  if (!d.title.trim() && !d.content.trim()) e.content = "Write a title or a few words first.";
  if (d.title.length > MAX_TITLE_LENGTH) e.title = `Keep the title under ${MAX_TITLE_LENGTH} characters.`;
  if (d.content.length > MAX_TEXT_LENGTH * 4) e.content = "That note is too long.";
  return e;
}

export interface CountdownDraft {
  title: string;
  date: string;
  /** optional */
  time: string;
  color: string;
}
export type CountdownErrors = Errors<"title" | "date" | "time" | "color">;
export function validateCountdownDraft(d: CountdownDraft, targetMsOf: (date: string, time: string) => number, nowMs: number): CountdownErrors {
  const e: CountdownErrors = {};
  const title = d.title.trim();
  if (!title) e.title = "Give your countdown a name.";
  else if (title.length > MAX_TITLE_LENGTH) e.title = `Keep the name under ${MAX_TITLE_LENGTH} characters.`;
  if (!isValidDateKey(d.date)) e.date = "Choose a valid date.";
  if (d.time && !isValidTime(d.time)) e.time = "Enter a valid time.";
  if (!isHexColor(d.color)) e.color = "Choose a colour.";
  if (!e.date && !e.time && targetMsOf(d.date, d.time) <= nowMs) e.date = "Pick a moment in the future.";
  return e;
}

export const hasErrors = (e: object) => Object.keys(e).length > 0;
