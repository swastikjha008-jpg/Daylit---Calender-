import { STORAGE_KEYS, STORAGE_VERSION } from "@/lib/constants";
import { removeStoredKey } from "@/lib/storage";
import { countdownStore } from "./use-countdowns";
import { eventsStore } from "./use-events";
import { notesStore } from "./use-notes";
import { preferencesStore, resetPreferences } from "./use-preferences";
import { tasksStore } from "./use-tasks";

/** Everything the person has created, as one JSON document they can keep. */
export function exportData(): string {
  return JSON.stringify(
    {
      app: "daylit",
      version: STORAGE_VERSION,
      exportedAt: new Date().toISOString(),
      events: eventsStore.getSnapshot(),
      notes: notesStore.getSnapshot(),
      tasks: tasksStore.getSnapshot(),
      countdowns: countdownStore.getSnapshot(),
      preferences: preferencesStore.getSnapshot(),
    },
    null,
    2,
  );
}

/** Wipes events, notes, tasks and countdowns (and any set-aside backups). Preferences go back to defaults. */
export function eraseAllData() {
  eventsStore.set([]);
  notesStore.set([]);
  tasksStore.set([]);
  countdownStore.set([]);
  resetPreferences();
  for (const key of Object.values(STORAGE_KEYS)) {
    if (key !== STORAGE_KEYS.preferences) removeStoredKey(`${key}`);
  }
}
