"use client";

import { ChevronUp, PanelRightOpen } from "lucide-react";
import { CalendarSkeleton, CalendarWorkspace } from "@/components/calendar/calendar-workspace";
import { DateDetailsPanel } from "@/components/calendar/date-details-panel";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useDaySummary, type CalendarController } from "@/hooks/use-calendar";
import { formatLongDate } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

/**
 * Desktop: the calendar takes about three quarters of the width, the day panel the rest (and can be hidden).
 * Tablet and phone: the calendar is full width and the day panel opens as a bottom sheet from a bar below it.
 */
export function Workspace({
  controller,
  sidebarOpen,
  onSidebarOpenChange,
  sheetOpen,
  onSheetOpenChange,
}: {
  controller: CalendarController;
  sidebarOpen: boolean;
  onSidebarOpenChange: (open: boolean) => void;
  sheetOpen: boolean;
  onSheetOpenChange: (open: boolean) => void;
}) {
  const { todayKey, selectedKey } = controller;
  const summary = useDaySummary(selectedKey);

  return (
    <>
      <main className="mx-auto flex w-full max-w-[1800px] min-h-0 flex-1 p-3 sm:p-4 lg:p-5">
        <div
          className={cn(
            "grid w-full min-h-0 gap-4 lg:gap-5",
            sidebarOpen ? "lg:grid-cols-[minmax(0,1fr)_clamp(340px,27%,440px)]" : "lg:grid-cols-[minmax(0,1fr)]",
          )}
        >
          <div className="relative min-h-0 min-w-0">
            {todayKey ? (
              <CalendarWorkspace handleRef={controller.handleRef} todayKey={todayKey} onSelectDate={controller.onCalendarSelect} />
            ) : (
              <CalendarSkeleton />
            )}
            {!sidebarOpen && (
              <Button variant="secondary" size="sm" className="absolute bottom-4 right-4 z-10 hidden shadow-sm lg:inline-flex" onClick={() => onSidebarOpenChange(true)} aria-label="Show day details">
                <PanelRightOpen /> Details
              </Button>
            )}
          </div>

          {sidebarOpen && (
            <aside className="hidden min-h-0 overflow-hidden rounded-[22px] border border-border bg-card lg:flex lg:flex-col">
              {todayKey ? <DateDetailsPanel className="flex-1" onCollapse={() => onSidebarOpenChange(false)} /> : <div aria-hidden className="flex-1 animate-pulse" />}
            </aside>
          )}
        </div>
      </main>

      {/* below lg: a bar that opens the day as a sheet */}
      {todayKey && (
        <div className="sticky bottom-0 z-30 border-t border-border bg-background px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
          <button
            type="button"
            onClick={() => onSheetOpenChange(true)}
            className="flex w-full items-center justify-between gap-3 rounded-panel border border-border bg-card px-4 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Open details for ${formatLongDate(selectedKey)}`}
          >
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-semibold tracking-[-0.01em]">{formatLongDate(selectedKey)}</span>
              <span className="block truncate text-[12px] text-muted-foreground">{summary || "Events, tasks, notes and countdowns"}</span>
            </span>
            <ChevronUp aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </button>
        </div>
      )}
      <Sheet open={sheetOpen} onOpenChange={onSheetOpenChange}>
        <SheetContent title={`Details for ${formatLongDate(selectedKey)}`}>
          <DateDetailsPanel className="min-h-0 flex-1 bg-background [&>header]:pt-1" />
        </SheetContent>
      </Sheet>
    </>
  );
}
