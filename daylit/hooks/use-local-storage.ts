"use client";

import { useSyncExternalStore } from "react";
import { storageStatus, type PersistedStore, type StorageStatus } from "@/lib/storage";

const noopSubscribe = () => () => {};

/** false while rendering on the server and during hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/** Read a persisted store. Server and hydration render the fallback, so there is no mismatch. */
export function usePersistedValue<T>(store: PersistedStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

export function useStorageStatus(): StorageStatus {
  return useSyncExternalStore(storageStatus.subscribe, storageStatus.getSnapshot, storageStatus.getServerSnapshot);
}
