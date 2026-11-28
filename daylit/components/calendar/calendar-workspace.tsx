"use client";

import { memo, useCallback, type Ref } from "react";
import MagicCalendar, { type DayExtraContext, type MagicCalendarHandle } from "@/components/ui/magic-calendar";
import { useCalendarData } from "@/hooks/use-calendar";
import { useResolvedTheme, usePreferences } from "@/hooks/use-preferences";
import { describeDay } from "@/lib/calendar-utils";
import { MonthYearPicker } from "./calendar-header";
import { DayIndicators } from "./date-indicators";

// Memoised: the clock and countdown ticks never reach it, and edits only re-render it, never restart its effects.
const Calendar = memo(MagicCalendar);

export function CalendarSkeleton() {
  return <div aria-hidden className="min-h-[420px] w-full animate-pulse rounded-[28px] bg-card shadow-[0_0_0_1px_var(--border)] lg:h-full" />;
}

/**
 * The upstream Magic Calendar, enlarged to fill its column, with Daylit's per-day marks drawn inside its cells.
 * All 18 celebrations, the sounds and the transitions are the component's own.
 */
export function CalendarWorkspace({
  handleRef,
  todayKey,
  onSelectDate,
}: {
  handleRef: Ref<MagicCalendarHandle>;
  todayKey: string;
  onSelectDate: (key: string) => void;
}) {
  const { preferences } = usePreferences();
  const theme = useResolvedTheme();
  const { dayIndex, moments } = useCalendarData();

  const renderDayExtra = useCallback(
    (ctx: DayExtraContext) => <DayIndicators info={dayIndex.get(ctx.key)} festivals={ctx.moments} roomy={ctx.roomy} rowHeight={ctx.rowHeight} />,
    [dayIndex],
  );
  const getDayLabel = useCallback((key: string) => describeDay(dayIndex.get(key)), [dayIndex]);
  const renderHeaderControls = useCallback(
    (c: { year: number; month: number; goTo: (y: number, m: number) => void }) => <MonthYearPicker year={c.year} month={c.month} goTo={c.goTo} />,
    [],
  );

  return (
    <Calendar
      fluid
      className="lg:h-full"
      dark={theme === "dark"}
      birthday={null}
      moments={moments}
      weekStart={preferences.weekStart}
      sound={preferences.soundEnabled}
      volume={preferences.volume}
      autoplay={preferences.celebrationAutoplay}
      todayKey={todayKey}
      onSelectDate={onSelectDate}
      renderDayExtra={renderDayExtra}
      getDayLabel={getDayLabel}
      renderHeaderControls={renderHeaderControls}
      handleRef={handleRef}
    />
  );
}
