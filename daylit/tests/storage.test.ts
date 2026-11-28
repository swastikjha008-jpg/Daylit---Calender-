import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCollectionStore, createMemoryStorage, createPersistedStore, setStorageAdapter, storageStatus } from "@/lib/storage";
import { isNote } from "@/lib/validation";
import type { Note } from "@/types/note";

const stamp = { createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };
const note = (id: string, over: Partial<Note> = {}): Note => ({ id, date: "2026-12-01", title: id, content: "", isPinned: false, ...stamp, ...over });
const flush = () => new Promise<void>((r) => queueMicrotask(r));

beforeEach(() => storageStatus.reset());
afterEach(() => setStorageAdapter(undefined));

describe("persisted collections", () => {
  it("starts empty and writes only when something changes", () => {
    const mem = createMemoryStorage();
    setStorageAdapter(mem);
    const store = createCollectionStore<Note>("t:notes", isNote);
    expect(store.getSnapshot()).toEqual([]);
    expect(mem.data.size).toBe(0); // loading never writes
    store.set((p) => [...p, note("a")]);
    expect(JSON.parse(mem.data.get("t:notes") as string)).toMatchObject({ v: 1, data: [{ id: "a" }] });
  });

  it("restores saved data after a refresh", () => {
    const mem = createMemoryStorage();
    setStorageAdapter(mem);
    const first = createCollectionStore<Note>("t:notes", isNote);
    first.set([note("a"), note("b")]);
    const afterRefresh = createCollectionStore<Note>("t:notes", isNote);
    expect(afterRefresh.getSnapshot().map((n) => n.id)).toEqual(["a", "b"]);
  });

  it("keeps good records, sets bad ones aside and says so", async () => {
    const mem = createMemoryStorage({ "t:notes": JSON.stringify({ v: 1, data: [note("ok"), { id: "bad", date: "2026-99-99" }, note("ok")] }) });
    setStorageAdapter(mem);
    const store = createCollectionStore<Note>("t:notes", isNote);
    expect(store.getSnapshot().map((n) => n.id)).toEqual(["ok"]);
    await flush();
    expect(storageStatus.getSnapshot().recovered).toBe(2); // the damaged one and the repeated id
    const backup = JSON.parse(mem.data.get("t:notes:backup") as string);
    expect(backup[0].payload).toHaveLength(2);
  });

  it("survives corrupted JSON without crashing and keeps a copy", async () => {
    const mem = createMemoryStorage({ "t:notes": "{not json" });
    setStorageAdapter(mem);
    const store = createCollectionStore<Note>("t:notes", isNote);
    expect(store.getSnapshot()).toEqual([]);
    await flush();
    expect(storageStatus.getSnapshot().recovered).toBe(1);
    expect(mem.data.get("t:notes:backup")).toContain("{not json");
  });

  it("sets aside data from an unknown schema version instead of overwriting it blindly", () => {
    const mem = createMemoryStorage({ "t:notes": JSON.stringify({ v: 99, data: [note("future")] }) });
    setStorageAdapter(mem);
    const store = createCollectionStore<Note>("t:notes", isNote);
    expect(store.getSnapshot()).toEqual([]);
    expect(mem.data.get("t:notes:backup")).toContain("future");
  });

  it("notifies subscribers and ignores no-op updates", () => {
    setStorageAdapter(createMemoryStorage());
    const store = createCollectionStore<Note>("t:notes", isNote);
    const listener = vi.fn();
    const off = store.subscribe(listener);
    store.set((p) => [...p, note("a")]);
    store.set((p) => p); // same reference: nothing happens
    expect(listener).toHaveBeenCalledTimes(1);
    off();
    store.set((p) => [...p, note("b")]);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("picks up changes made elsewhere (another tab)", () => {
    const mem = createMemoryStorage();
    setStorageAdapter(mem);
    const store = createCollectionStore<Note>("t:notes", isNote);
    const off = store.subscribe(() => {});
    expect(store.getSnapshot()).toEqual([]);
    mem.setItem("t:notes", JSON.stringify({ v: 1, data: [note("from-tab-2")] }));
    window.dispatchEvent(new StorageEvent("storage", { key: "t:notes" }));
    expect(store.getSnapshot().map((n) => n.id)).toEqual(["from-tab-2"]);
    off();
  });
});

describe("storage trouble", () => {
  it("keeps working in memory and reports it when storage is blocked", async () => {
    setStorageAdapter(null);
    const store = createCollectionStore<Note>("t:notes", isNote);
    store.set([note("a")]);
    expect(store.getSnapshot()).toHaveLength(1);
    await flush();
    expect(storageStatus.getSnapshot().writeError).toBe("unavailable");
  });

  it("reports a full disk, keeps the data in memory, and clears the warning once saving works again", async () => {
    const mem = createMemoryStorage();
    let full = true;
    setStorageAdapter({
      ...mem,
      setItem: (k, v) => {
        if (full) throw new DOMException("full", "QuotaExceededError");
        mem.setItem(k, v);
      },
    });
    const store = createCollectionStore<Note>("t:notes", isNote);
    store.set([note("a")]);
    await flush();
    expect(storageStatus.getSnapshot().writeError).toBe("quota");
    expect(store.getSnapshot()).toHaveLength(1);
    full = false;
    store.set((p) => [...p, note("b")]);
    await flush();
    expect(storageStatus.getSnapshot().writeError).toBeNull();
  });

  it("reads through a throwing getItem", async () => {
    setStorageAdapter({ getItem: () => { throw new Error("denied"); }, setItem: () => {}, removeItem: () => {} });
    const store = createPersistedStore({ key: "k", fallback: 1, parse: (d) => ({ value: d as number, rejected: [] }) });
    expect(store.getSnapshot()).toBe(1);
    await flush();
    expect(storageStatus.getSnapshot().writeError).toBe("unavailable");
  });
});
