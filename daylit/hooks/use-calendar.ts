"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { MagicCalendarHandle } from "@/components/ui/magic-calendar";
import { buildDayIndex, describeDay, eventMoments, type DayInfo } from "@/lib/calendar-utils";
import { parseDateKey } from "@/lib/date-utils";
import type { CalendarEffect, CalendarMoment } from "@/types/calendar";
import { useCountdowns } from "./use-countdowns";
import { useEvents } from "./use-events";
import { useNotes } from "./use-notes";
import { useTasks } from "./use-tasks";
import { useTodayKey } from "./use-clock";

export interface CalendarController {
  handleRef: RefObject<MagicCalendarHandle | null>;
  todayKey: string;
  /** The selected local date; follows today until the person picks another day. */
  selectedKey: string;
  /** Wired to the calendar's onSelectDate. */
  onCalendarSelect: (key: string) => void;
  selectDate: (key: string, opts?: { celebrate?: boolean }) => void;
  goToday: () => void;
  playEffect: (effect: CalendarEffect) => void;
}

/**
 * Owns the selected date next to the calendar, which keeps its own visible-month state.
 * The calendar stays the source of truth for navigation; the host only learns which date is selected.
 */
export function useCalendarController(): CalendarController {
  const handleRef = useRef<MagicCalendarHandle | null>(null);
  const todayKey = useTodayKey();
  const [picked, setPicked] = useState<string | null>(null);
  const selectedKey = picked ?? todayKey;

  // what the person picked by hand (null = following today); only changes on a pick, never at midnight
  const pickedRef = useRef<string | null>(null);
  useEffect(() => {
    pickedRef.current = picked;
  }, [picked]);
  const previousToday = useRef(todayKey);

  // Local midnight: if the person was looking at "today", carry them to the new today.
  useEffect(() => {
    const prev = previousToday.current;
    previousToday.current = todayKey;
    if (!prev || !todayKey || prev === todayKey) return;
    if (pickedRef.current === null || pickedRef.current === prev) {
      const p = parseDateKey(todayKey);
      if (p) handleRef.current?.select(p.y, p.m, p.d, false);
    }
  }, [todayKey]);

  const selectDate = useCallback((key: string, opts?: { celebrate?: boolean }) => {
    const p = parseDateKey(key);
    if (!p) return;
    handleRef.current?.select(p.y, p.m, p.d, opts?.celebrate ?? false);
  }, []);

  const goToday = useCallback(() => handleRef.current?.goToday(), []);
  const playEffect = useCallback((effect: CalendarEffect) => handleRef.current?.play(effect), []);
  const onCalendarSelect = useCallback((key: string) => setPicked(key), []);

  return useMemo(
    () => ({ handleRef, todayKey, selectedKey, onCalendarSelect, selectDate, goToday, playEffect }),
    [todayKey, selectedKey, onCalendarSelect, selectDate, goToday, playEffect],
  );
}

const NO_MOMENTS: CalendarMoment[] = [];

/** One lookup for everything the calendar draws per day, plus the celebration moments from personal events. */
export function useCalendarData(): { dayIndex: Map<string, DayInfo>; moments: CalendarMoment[] } {
  const { events, byDate } = useEvents();
  const { notes } = useNotes();
  const { tasks } = useTasks();
  const countdowns = useCountdowns();

  const dayIndex = useMemo(
    () => buildDayIndex({ events: byDate, notes, tasks, countdowns }),
    [byDate, notes, tasks, countdowns],
  );

  // Only celebration-relevant fields feed the engine, so editing a description never touches it.
  const signature = useMemo(() => JSON.stringify(eventMoments(events)), [events]);
  const moments = useMemo(() => (signature === "[]" ? NO_MOMENTS : (JSON.parse(signature) as CalendarMoment[])), [signature]);

  return { dayIndex, moments };
}

/** A one-line summary of a single day, for the mobile bar. */
export function useDaySummary(key: string): string {
  const { byDate: events } = useEvents();
  const { byDate: notes } = useNotes();
  const { byDate: tasks } = useTasks();
  const countdowns = useCountdowns();
  return useMemo(() => {
    const info = buildDayIndex({
      events: new Map(events.has(key) ? [[key, events.get(key) ?? []]] : []),
      notes: notes.get(key) ?? [],
      tasks: tasks.get(key) ?? [],
      countdowns,
    }).get(key);
    return describeDay(info);
  }, [key, events, notes, tasks, countdowns]);
}
