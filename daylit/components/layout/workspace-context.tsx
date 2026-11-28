"use client";

import { createContext, useContext } from "react";
import type { CalendarEffect } from "@/types/calendar";

export interface WorkspaceContextValue {
  todayKey: string;
  selectedKey: string;
  selectDate: (key: string, opts?: { celebrate?: boolean }) => void;
  playEffect: (effect: CalendarEffect) => void;
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside the Daylit workspace");
  return ctx;
}
