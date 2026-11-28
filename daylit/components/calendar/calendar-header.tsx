"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const MONTHS = Array.from({ length: 12 }, (_, m) => new Date(2000, m, 1).toLocaleString(undefined, { month: "short" }));
const MONTH_FULL = Array.from({ length: 12 }, (_, m) => new Date(2000, m, 1).toLocaleString(undefined, { month: "long" }));

/**
 * Month and year selection: previous/next year and a grid of months. It lives in the calendar's own
 * header (through the component's renderHeaderControls slot) so the original arrows and Today stay as they were.
 */
export function MonthYearPicker({ year, month, goTo }: { year: number; month: number; goTo: (year: number, month: number) => void }) {
  const [open, setOpen] = useState(false);
  const [shownYear, setShownYear] = useState(year);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setShownYear(year);
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Choose month and year"
          className="grid h-8 w-8 place-items-center rounded-full outline-none transition-[transform,background-color] duration-200 hover:[background:var(--hover)] focus-visible:shadow-[0_0_0_2px_#0071e3] active:scale-90"
          style={{ color: "var(--fg)" }}
        >
          <CalendarDays aria-hidden className="size-[17px]" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64" aria-label="Choose month and year">
        <div className="mb-2 flex items-center justify-between">
          <Button variant="ghost" size="icon-sm" aria-label="Previous year" onClick={() => setShownYear((y) => y - 1)}>
            <ChevronLeft />
          </Button>
          <span aria-live="polite" className="font-mono text-[14px] font-medium tabular-nums">
            {shownYear}
          </span>
          <Button variant="ghost" size="icon-sm" aria-label="Next year" onClick={() => setShownYear((y) => y + 1)}>
            <ChevronRight />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {MONTHS.map((label, m) => {
            const current = shownYear === year && m === month;
            return (
              <button
                key={label}
                type="button"
                aria-label={`${MONTH_FULL[m]} ${shownYear}`}
                aria-current={current ? "date" : undefined}
                onClick={() => {
                  goTo(shownYear, m);
                  setOpen(false);
                }}
                className={cn(
                  "h-9 rounded-control text-[13px] font-medium outline-none transition-colors hover:bg-foreground/[0.07] focus-visible:ring-2 focus-visible:ring-ring",
                  current && "bg-primary text-primary-foreground hover:bg-primary",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
