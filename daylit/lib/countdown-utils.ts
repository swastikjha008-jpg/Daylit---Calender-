import type { Countdown } from "@/types/countdown";
import type { CalendarEvent } from "@/types/event";
import { dateFromKey, getLocalTimeZone } from "./date-utils";

export interface Remaining {
  /** milliseconds left, never negative */
  total: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

/** Always derived from the absolute target and the current clock; nothing is ever decremented. */
export function getRemaining(targetAtMs: number, nowMs: number): Remaining {
  const total = Number.isFinite(targetAtMs) ? Math.max(0, Math.floor((targetAtMs - nowMs) / 1000) * 1000) : 0;
  const s = total / 1000;
  return {
    total,
    days: Math.floor(s / 86_400),
    hours: Math.floor((s % 86_400) / 3_600),
    minutes: Math.floor((s % 3_600) / 60),
    seconds: s % 60,
    done: !Number.isFinite(targetAtMs) || targetAtMs <= nowMs,
  };
}

/** Date-only targets mean the start of that local day. */
export function targetAtFor(dateKey: string, time?: string | null): string {
  return dateFromKey(dateKey, time).toISOString();
}

export const targetMs = (c: Pick<Countdown, "targetAt">): number => new Date(c.targetAt).getTime();

export function isCountdownDone(c: Pick<Countdown, "targetAt">, nowMs: number): boolean {
  return targetMs(c) <= nowMs;
}

/** Upcoming first (pinned, then soonest), finished ones after, most recent first. */
export function sortCountdowns<T extends Countdown>(list: readonly T[], nowMs: number): T[] {
  const upcoming = list.filter((c) => !isCountdownDone(c, nowMs));
  const finished = list.filter((c) => isCountdownDone(c, nowMs));
  upcoming.sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || targetMs(a) - targetMs(b));
  finished.sort((a, b) => targetMs(b) - targetMs(a));
  return [...upcoming, ...finished];
}

/** What a linked countdown should look like after its event changes. */
export function syncLinkedCountdown(countdown: Countdown, event: CalendarEvent, updatedAt: string): Countdown {
  const targetAt = targetAtFor(event.date, event.allDay ? null : event.startTime);
  const moved = targetAt !== countdown.targetAt;
  return {
    ...countdown,
    title: event.title,
    color: event.color,
    targetAt,
    timeZone: getLocalTimeZone(),
    // moving the event into the future makes the countdown live again
    celebratedAt: moved && new Date(targetAt).getTime() > Date.now() ? null : countdown.celebratedAt,
    updatedAt,
  };
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
