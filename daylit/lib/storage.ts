import { STORAGE_VERSION } from "./constants";

/**
 * Everything the app persists goes through here. Swap the adapter (or this file) to move to a database later.
 * Rules: never touch LocalStorage on the server, never write on load, validate everything read back,
 * and set aside (never silently drop) anything that can't be read.
 */

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

let override: StorageAdapter | null | undefined;
let cached: StorageAdapter | null | undefined;

/** For tests: pass an adapter (or null for "storage blocked"); pass undefined to go back to the browser. */
export function setStorageAdapter(adapter: StorageAdapter | null | undefined) {
  override = adapter;
  cached = undefined;
}

export function createMemoryStorage(initial: Record<string, string> = {}): StorageAdapter & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => (data.has(k) ? (data.get(k) as string) : null),
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

function getAdapter(): StorageAdapter | null {
  if (override !== undefined) return override;
  if (cached !== undefined) return cached;
  if (typeof window === "undefined") return null;
  try {
    const ls = window.localStorage;
    ls.setItem("daylit:probe", "1");
    ls.removeItem("daylit:probe");
    cached = ls;
  } catch {
    cached = null; // blocked, private mode, or full
  }
  return cached;
}

// ───────────── status: lets the UI say so when data can't be saved or had to be set aside ─────────────

export interface StorageStatus {
  writeError: null | "unavailable" | "quota" | "unknown";
  /** records that couldn't be read and were copied to a backup key */
  recovered: number;
}

const SERVER_STATUS: StorageStatus = { writeError: null, recovered: 0 };
let status: StorageStatus = SERVER_STATUS;
const statusListeners = new Set<() => void>();

function patchStatus(patch: Partial<StorageStatus>) {
  const next = { ...status, ...patch };
  if (next.writeError === status.writeError && next.recovered === status.recovered) return;
  status = next;
  // never notify while another component may be rendering
  queueMicrotask(() => statusListeners.forEach((l) => l()));
}

export const storageStatus = {
  subscribe(l: () => void) {
    statusListeners.add(l);
    return () => void statusListeners.delete(l);
  },
  getSnapshot: () => status,
  getServerSnapshot: () => SERVER_STATUS,
  dismissRecovered: () => patchStatus({ recovered: 0 }),
  reset: () => {
    status = SERVER_STATUS;
  },
};

const isQuotaError = (err: unknown) =>
  err instanceof DOMException &&
  (err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED" || err.code === 22 || err.code === 1014);

function backup(key: string, payload: unknown) {
  const a = getAdapter();
  if (!a) return;
  const bk = `${key}:backup`;
  try {
    const prev = a.getItem(bk);
    const list: unknown[] = prev ? (JSON.parse(prev) as unknown[]) : [];
    list.push({ at: new Date().toISOString(), payload });
    a.setItem(bk, JSON.stringify(list));
  } catch {
    console.warn(`[daylit] couldn't keep a backup of unreadable data under ${key}`);
  }
}

// ───────────── persisted stores ─────────────

export interface PersistedStore<T> {
  subscribe(listener: () => void): () => void;
  getSnapshot(): T;
  getServerSnapshot(): T;
  set(updater: T | ((prev: T) => T)): void;
  /** Read again from storage (another tab changed it, or a test swapped the adapter). */
  reload(): void;
  readonly key: string;
}

interface StoreOptions<T> {
  key: string;
  fallback: T;
  parse: (data: unknown) => { value: T; rejected: unknown[] };
  serialize?: (value: T) => unknown;
}

export function createPersistedStore<T>({ key, fallback, parse, serialize }: StoreOptions<T>): PersistedStore<T> {
  let state = fallback;
  let loaded = false;
  const listeners = new Set<() => void>();

  const emit = () => listeners.forEach((l) => l());

  function load() {
    if (loaded) return;
    loaded = true;
    state = fallback;
    const a = getAdapter();
    if (!a) {
      patchStatus({ writeError: "unavailable" });
      return;
    }
    let raw: string | null = null;
    try {
      raw = a.getItem(key);
    } catch {
      patchStatus({ writeError: "unavailable" });
      return;
    }
    if (raw === null) return;
    let envelope: unknown;
    try {
      envelope = JSON.parse(raw);
    } catch {
      backup(key, raw);
      patchStatus({ recovered: status.recovered + 1 });
      return;
    }
    const env = envelope as { v?: unknown; data?: unknown } | null;
    if (!env || typeof env !== "object" || env.v !== STORAGE_VERSION || !("data" in env)) {
      backup(key, envelope);
      patchStatus({ recovered: status.recovered + 1 });
      return;
    }
    const { value, rejected } = parse(env.data);
    state = value;
    if (rejected.length) {
      backup(key, rejected);
      patchStatus({ recovered: status.recovered + rejected.length });
    }
  }

  function write() {
    const a = getAdapter();
    if (!a) return patchStatus({ writeError: "unavailable" });
    try {
      a.setItem(key, JSON.stringify({ v: STORAGE_VERSION, data: serialize ? serialize(state) : state }));
      if (status.writeError) patchStatus({ writeError: null });
    } catch (err) {
      patchStatus({ writeError: isQuotaError(err) ? "quota" : "unknown" });
    }
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === key || e.key === null) store.reload();
  };

  const store: PersistedStore<T> = {
    key,
    subscribe(listener) {
      if (listeners.size === 0 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot() {
      if (typeof window === "undefined") return fallback;
      load();
      return state;
    },
    getServerSnapshot: () => fallback,
    set(updater) {
      load();
      const next = typeof updater === "function" ? (updater as (p: T) => T)(state) : updater;
      if (Object.is(next, state)) return;
      state = next;
      write();
      emit();
    },
    reload() {
      loaded = false;
      load();
      emit();
    },
  };
  return store;
}

const NO_ITEMS: never[] = [];

/** Keeps the valid records, hands back the rest so they can be set aside, and ignores repeated ids. */
export function parseCollection<T extends { id: string }>(isValid: (x: unknown) => x is T) {
  return (data: unknown): { value: T[]; rejected: unknown[] } => {
    if (!Array.isArray(data)) return { value: [], rejected: [data] };
    const value: T[] = [];
    const rejected: unknown[] = [];
    const seen = new Set<string>();
    for (const item of data) {
      if (isValid(item) && !seen.has(item.id)) {
        seen.add(item.id);
        value.push(item);
      } else rejected.push(item);
    }
    return { value, rejected };
  };
}

export function createCollectionStore<T extends { id: string }>(key: string, isValid: (x: unknown) => x is T) {
  return createPersistedStore<T[]>({ key, fallback: NO_ITEMS as T[], parse: parseCollection(isValid) });
}

/** Remove a key and its backup entirely (used by "erase all data"). */
export function removeStoredKey(key: string) {
  const a = getAdapter();
  try {
    a?.removeItem(key);
    a?.removeItem(`${key}:backup`);
  } catch {
    /* nothing to do */
  }
}
