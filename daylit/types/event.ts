import type { CalendarEffect, DateKey } from "./calendar";

export const EVENT_CATEGORIES = [
  "Personal",
  "Work",
  "Education",
  "Birthday",
  "Meeting",
  "Deadline",
  "Reminder",
  "Other",
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  date: DateKey;
  /** "HH:mm" */
  startTime: string | null;
  /** "HH:mm" */
  endTime: string | null;
  allDay: boolean;
  category: EventCategory;
  /** "#rrggbb" */
  color: string;
  celebrationEffect: CalendarEffect | null;
  createdAt: string;
  updatedAt: string;
}

/** Everything the user edits; ids and timestamps are managed by the store. */
export type EventInput = Omit<CalendarEvent, "id" | "createdAt" | "updatedAt">;
