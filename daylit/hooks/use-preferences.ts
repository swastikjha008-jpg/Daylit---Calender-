"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { DEFAULT_PREFERENCES, STORAGE_KEYS } from "@/lib/constants";
import { createPersistedStore } from "@/lib/storage";
import { sanitizePreferences } from "@/lib/validation";
import type { Preferences } from "@/types/preferences";
import { usePersistedValue } from "./use-local-storage";

export const preferencesStore = createPersistedStore<Preferences>({
  key: STORAGE_KEYS.preferences,
  fallback: DEFAULT_PREFERENCES,
  parse: (data) => ({ value: sanitizePreferences(data), rejected: [] }),
});

export function updatePreferences(patch: Partial<Preferences>) {
  preferencesStore.set((prev) => sanitizePreferences({ ...prev, ...patch }));
}

export function resetPreferences() {
  preferencesStore.set({ ...DEFAULT_PREFERENCES });
}

export function usePreferences() {
  const preferences = usePersistedValue(preferencesStore);
  const update = useCallback((patch: Partial<Preferences>) => updatePreferences(patch), []);
  const reset = useCallback(() => resetPreferences(), []);
  return useMemo(() => ({ preferences, update, reset }), [preferences, update, reset]);
}

// ───────────── theme ─────────────

const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribeScheme(cb: () => void) {
  const mq = window.matchMedia(DARK_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** "light" or "dark": the chosen theme, with "system" resolved against the device. Light on the server. */
export function useResolvedTheme(): "light" | "dark" {
  const { theme } = usePersistedValue(preferencesStore);
  const systemDark = useSyncExternalStore(
    subscribeScheme,
    () => window.matchMedia(DARK_QUERY).matches,
    () => false,
  );
  return theme === "dark" || (theme === "system" && systemDark) ? "dark" : "light";
}
