import type { DateKey } from "@/types/calendar";

const pad = (n: number) => String(n).padStart(2, "0");

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** month is 0 to 11 */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** month is 0 to 11 */
export function dateKeyFromParts(year: number, month: number, day: number): DateKey {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

/** The local calendar date of a moment. Never goes through UTC. */
export function toDateKey(date: Date): DateKey {
  return dateKeyFromParts(date.getFullYear(), date.getMonth(), date.getDate());
}

const KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Strict parse: rejects 2026-02-30 and friends. month in the result is 0 to 11. */
export function parseDateKey(key: unknown): { y: number; m: number; d: number } | null {
  if (typeof key !== "string") return null;
  const match = KEY_RE.exec(key);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  if (m < 0 || m > 11 || d < 1 || d > daysInMonth(y, m)) return null;
  return { y, m, d };
}

export const isValidDateKey = (key: unknown): key is DateKey => parseDateKey(key) !== null;

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
export const isValidTime = (t: unknown): t is string => typeof t === "string" && TIME_RE.test(t);

/** Local Date for a key, at "HH:mm" (default: the start of the day). */
export function dateFromKey(key: DateKey, time?: string | null): Date {
  const p = parseDateKey(key);
  if (!p) return new Date(NaN);
  if (time && isValidTime(time)) {
    const [h, m] = time.split(":").map(Number);
    return new Date(p.y, p.m, p.d, h, m, 0, 0);
  }
  return new Date(p.y, p.m, p.d, 0, 0, 0, 0);
}

export function addDaysToKey(key: DateKey, days: number): DateKey {
  const p = parseDateKey(key);
  if (!p) return key;
  return toDateKey(new Date(p.y, p.m, p.d + days));
}

/** Whole calendar days from a to b (DST safe). */
export function diffInDays(a: DateKey, b: DateKey): number {
  const pa = parseDateKey(a);
  const pb = parseDateKey(b);
  if (!pa || !pb) return 0;
  return Math.round((Date.UTC(pb.y, pb.m, pb.d) - Date.UTC(pa.y, pa.m, pa.d)) / 86_400_000);
}

export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function formatLongDate(key: DateKey, withYear = false): string {
  const d = dateFromKey(key);
  if (Number.isNaN(d.getTime())) return key;
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(d);
}

export function formatShortDate(key: DateKey): string {
  const d = dateFromKey(key);
  if (Number.isNaN(d.getTime())) return key;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(d);
}

export function relativeDayLabel(key: DateKey, todayKey: DateKey): string {
  const n = diffInDays(todayKey, key);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return n > 0 ? `In ${n} days` : `${-n} days ago`;
}

export interface ClockFormat {
  hour12: boolean;
  showSeconds: boolean;
  timeZone?: string;
}

export function formatClock(ms: number, { hour12, showSeconds, timeZone }: ClockFormat): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: hour12 ? "numeric" : "2-digit",
    minute: "2-digit",
    ...(showSeconds ? { second: "2-digit" } : {}),
    hour12,
    timeZone,
  }).format(ms);
}

/** "14:30" -> "2:30 PM" or "14:30" */
export function formatTimeOfDay(time: string, hour12: boolean): string {
  if (!isValidTime(time)) return time;
  const [h, m] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(undefined, { hour: hour12 ? "numeric" : "2-digit", minute: "2-digit", hour12 }).format(
    new Date(2000, 0, 1, h, m),
  );
}
