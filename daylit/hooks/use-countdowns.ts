"use client";

import { STORAGE_KEYS } from "@/lib/constants";
import { getLocalTimeZone } from "@/lib/date-utils";
import { createCollectionStore } from "@/lib/storage";
import { newId, nowIso } from "@/lib/utils";
import { isCountdown } from "@/lib/validation";
import type { Countdown, CountdownInput } from "@/types/countdown";
import { usePersistedValue } from "./use-local-storage";

export const countdownStore = createCollectionStore<Countdown>(STORAGE_KEYS.countdowns, isCountdown);

export function createCountdown(input: CountdownInput): Countdown {
  const now = nowIso();
  const countdown: Countdown = {
    ...input,
    id: newId(),
    timeZone: getLocalTimeZone(),
    eventId: null,
    celebratedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  countdownStore.set((prev) => [...prev, countdown]);
  return countdown;
}

/** Editing the target brings a finished countdown back to life, so it may celebrate again. */
export function saveCountdown(id: string, input: CountdownInput) {
  const updatedAt = nowIso();
  countdownStore.set((prev) =>
    prev.map((c) => {
      if (c.id !== id) return c;
      const moved = c.targetAt !== input.targetAt;
      return {
        ...c,
        ...input,
        timeZone: moved ? getLocalTimeZone() : c.timeZone,
        celebratedAt: moved ? null : c.celebratedAt,
        updatedAt,
      };
    }),
  );
}

export function toggleCountdownPin(id: string) {
  countdownStore.set((prev) => prev.map((c) => (c.id === id ? { ...c, isPinned: !c.isPinned } : c)));
}

export function deleteCountdown(id: string) {
  countdownStore.set((prev) => prev.filter((c) => c.id !== id));
}

/** Remember that this countdown has finished, so its celebration can never play twice. */
export function markCountdownCelebrated(id: string, at: string = nowIso()) {
  countdownStore.set((prev) => prev.map((c) => (c.id === id && !c.celebratedAt ? { ...c, celebratedAt: at } : c)));
}

export function useCountdowns() {
  return usePersistedValue(countdownStore);
}
