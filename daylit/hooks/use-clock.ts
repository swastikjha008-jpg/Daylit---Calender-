"use client";

import { useSyncExternalStore } from "react";
import { getLocalTimeZone, toDateKey } from "@/lib/date-utils";

/**
 * One shared clock for the whole app. A single timer, aligned to the second, feeds the live clock and every
 * countdown. Components subscribe to a *derived value*, so the calendar only re-renders when the value it reads
 * (the local date) actually changes, never on every tick.
 */

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
const nowSecond = () => Math.floor(Date.now() / 1000) * 1000;
/** Cached so repeated reads inside one render agree; only the tick moves it while anyone is subscribed. */
let current = nowSecond();

const notify = () => {
  current = nowSecond();
  listeners.forEach((l) => l());
};

function schedule() {
  timer = setTimeout(() => {
    notify();
    if (listeners.size) schedule();
  }, 1000 - (Date.now() % 1000) + 5);
}

/** Device sleep, throttled background tabs and clock changes: re-read the time as soon as we're back. */
const wake = notify;

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    schedule();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("focus", wake);
    window.addEventListener("pageshow", wake);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("focus", wake);
      window.removeEventListener("pageshow", wake);
    }
  };
}

function getNow() {
  if (listeners.size === 0) current = nowSecond();
  return current;
}

/** Current time in ms, floored to the second. null on the server and during hydration. */
export function useNow(): number | null {
  return useSyncExternalStore(subscribe, getNow, () => null);
}

/** The local date as "YYYY-MM-DD". Only changes at local midnight (or when the device zone changes). "" on the server. */
export function useTodayKey(): string {
  return useSyncExternalStore(
    subscribe,
    () => toDateKey(new Date()),
    () => "",
  );
}

/** The device's IANA time zone. "" on the server. */
export function useTimeZone(): string {
  return useSyncExternalStore(subscribe, getLocalTimeZone, () => "");
}
