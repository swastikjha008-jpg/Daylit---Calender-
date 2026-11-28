"use client";

import { useEffect, useRef } from "react";
import { useNow } from "@/hooks/use-clock";
import { markCountdownCelebrated, useCountdowns } from "@/hooks/use-countdowns";
import { targetMs } from "@/lib/countdown-utils";
import type { CalendarEffect } from "@/types/calendar";

/**
 * Headless. Watches the shared clock and, the first time a countdown reaches zero, records it (so it can never
 * celebrate twice) and, if it was reached while Daylit was open, asks the calendar to play its celebration.
 * Countdowns that ended while the app was closed, or that were only just edited into the past, finish silently.
 */
export function CountdownWatcher({ onCelebrate }: { onCelebrate: (effect: CalendarEffect) => void }) {
  const now = useNow();
  const countdowns = useCountdowns();
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (now === null) return;
    let play: CalendarEffect | null = null;
    for (const c of countdowns) {
      if (c.celebratedAt) continue;
      const t = targetMs(c);
      if (t > now) continue;
      const reachedWhileOpen = t >= openedAt.current - 1500 && new Date(c.updatedAt).getTime() <= t;
      markCountdownCelebrated(c.id);
      if (reachedWhileOpen && c.celebrationEffect) play = c.celebrationEffect;
    }
    if (play) onCelebrate(play);
  }, [now, countdowns, onCelebrate]);

  return null;
}
