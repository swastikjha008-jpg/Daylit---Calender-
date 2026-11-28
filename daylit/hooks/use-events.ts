"use client";

import { useMemo } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import { syncLinkedCountdown, targetAtFor } from "@/lib/countdown-utils";
import { getLocalTimeZone } from "@/lib/date-utils";
import { createCollectionStore } from "@/lib/storage";
import { newId, nowIso } from "@/lib/utils";
import { isCalendarEvent } from "@/lib/validation";
import type { CalendarEvent, EventInput } from "@/types/event";
import { countdownStore } from "./use-countdowns";
import { usePersistedValue } from "./use-local-storage";

export const eventsStore = createCollectionStore<CalendarEvent>(STORAGE_KEYS.events, isCalendarEvent);

/** All-day first, then by start time, then by creation. */
export function compareEvents(a: CalendarEvent, b: CalendarEvent): number {
  if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
  return (a.startTime ?? "").localeCompare(b.startTime ?? "") || a.createdAt.localeCompare(b.createdAt);
}

/** Make an event in the store; optionally with a countdown that follows it. */
export function createEvent(input: EventInput, options: { countdown?: boolean } = {}): CalendarEvent {
  const now = nowIso();
  const event: CalendarEvent = { ...input, id: newId(), createdAt: now, updatedAt: now };
  eventsStore.set((prev) => [...prev, event]);
  if (options.countdown) createLinkedCountdown(event);
  return event;
}

/** Update an event; its linked countdown (if any) follows, or is created/removed to match `countdown`. */
export function saveEvent(id: string, input: EventInput, options: { countdown?: boolean } = {}): CalendarEvent | null {
  let saved: CalendarEvent | null = null;
  const updatedAt = nowIso();
  eventsStore.set((prev) =>
    prev.map((e) => {
      if (e.id !== id) return e;
      saved = { ...e, ...input, updatedAt };
      return saved;
    }),
  );
  const event = saved as CalendarEvent | null;
  if (!event) return null;
  const linked = countdownStore.getSnapshot().find((c) => c.eventId === id);
  if (linked && options.countdown === false) {
    countdownStore.set((prev) => prev.filter((c) => c.id !== linked.id));
  } else if (linked) {
    countdownStore.set((prev) => prev.map((c) => (c.id === linked.id ? syncLinkedCountdown(c, event, updatedAt) : c)));
  } else if (options.countdown) {
    createLinkedCountdown(event);
  }
  return event;
}

/** What to do with the countdown that follows a deleted event: it is the caller's job to ask. */
export function deleteEvent(id: string, linkedCountdown: "delete" | "keep" = "keep") {
  eventsStore.set((prev) => prev.filter((e) => e.id !== id));
  const now = nowIso();
  countdownStore.set((prev) =>
    linkedCountdown === "delete"
      ? prev.filter((c) => c.eventId !== id)
      : prev.map((c) => (c.eventId === id ? { ...c, eventId: null, updatedAt: now } : c)),
  );
}

function createLinkedCountdown(event: CalendarEvent) {
  const now = nowIso();
  countdownStore.set((prev) => [
    ...prev,
    {
      id: newId(),
      title: event.title,
      targetAt: targetAtFor(event.date, event.allDay ? null : event.startTime),
      timeZone: getLocalTimeZone(),
      eventId: event.id,
      color: event.color,
      isPinned: false,
      celebrationEffect: event.celebrationEffect,
      celebratedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ]);
}

export function useEvents() {
  const events = usePersistedValue(eventsStore);
  const byDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of events) {
      const list = map.get(e.date);
      if (list) list.push(e);
      else map.set(e.date, [e]);
    }
    map.forEach((list) => list.sort(compareEvents));
    return map;
  }, [events]);
  return { events, byDate };
}
