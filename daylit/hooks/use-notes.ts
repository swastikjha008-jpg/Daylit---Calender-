"use client";

import { useMemo } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import { createCollectionStore } from "@/lib/storage";
import { newId, nowIso } from "@/lib/utils";
import { isNote } from "@/lib/validation";
import type { Note, NoteInput } from "@/types/note";
import { usePersistedValue } from "./use-local-storage";

export const notesStore = createCollectionStore<Note>(STORAGE_KEYS.notes, isNote);

/** Pinned first, then most recently edited. */
export const compareNotes = (a: Note, b: Note) =>
  Number(b.isPinned) - Number(a.isPinned) || b.updatedAt.localeCompare(a.updatedAt);

export function createNote(date: string, input: NoteInput): Note {
  const now = nowIso();
  const note: Note = { id: newId(), date, title: input.title.trim(), content: input.content, isPinned: false, createdAt: now, updatedAt: now };
  notesStore.set((prev) => [...prev, note]);
  return note;
}

export function saveNote(id: string, input: NoteInput) {
  const updatedAt = nowIso();
  notesStore.set((prev) => prev.map((n) => (n.id === id ? { ...n, title: input.title.trim(), content: input.content, updatedAt } : n)));
}

export function toggleNotePin(id: string) {
  notesStore.set((prev) => prev.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n)));
}

export function deleteNote(id: string) {
  notesStore.set((prev) => prev.filter((n) => n.id !== id));
}

export function useNotes() {
  const notes = usePersistedValue(notesStore);
  const byDate = useMemo(() => {
    const map = new Map<string, Note[]>();
    for (const n of notes) {
      const list = map.get(n.date);
      if (list) list.push(n);
      else map.set(n.date, [n]);
    }
    map.forEach((list) => list.sort(compareNotes));
    return map;
  }, [notes]);
  return { notes, byDate };
}
