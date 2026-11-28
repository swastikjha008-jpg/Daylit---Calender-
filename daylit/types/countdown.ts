import type { CalendarEffect } from "./calendar";

export interface Countdown {
  id: string;
  title: string;
  /** Absolute moment, ISO timestamp. Remaining time is always derived from this. */
  targetAt: string;
  /** IANA identifier of the zone the countdown was created in. */
  timeZone: string;
  /** Set when the countdown follows a calendar event. */
  eventId: string | null;
  color: string;
  isPinned: boolean;
  celebrationEffect: CalendarEffect | null;
  /** Stored so a celebration never plays twice. */
  celebratedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CountdownInput = Pick<
  Countdown,
  "title" | "targetAt" | "color" | "isPinned" | "celebrationEffect"
>;
