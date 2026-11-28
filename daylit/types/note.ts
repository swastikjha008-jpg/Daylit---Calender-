import type { DateKey } from "./calendar";

export interface Note {
  id: string;
  date: DateKey;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NoteInput = Pick<Note, "title" | "content">;
