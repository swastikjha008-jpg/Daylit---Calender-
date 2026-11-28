"use client";

import { useNow, useTimeZone } from "@/hooks/use-clock";
import { usePreferences } from "@/hooks/use-preferences";
import { formatClock } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

/**
 * The live clock. It reads the shared clock, so only this small component re-renders every second.
 * Tabular numerals keep the digits from jittering; nothing here is announced to screen readers on each tick.
 */
export function LiveClock({
  showDate = true,
  hideDateFromMd = false,
  className,
}: {
  showDate?: boolean;
  /** hide the date line on wider screens, where the header already shows it */
  hideDateFromMd?: boolean;
  className?: string;
}) {
  const now = useNow();
  const timeZone = useTimeZone();
  const { preferences } = usePreferences();
  const { hour12, showSeconds } = preferences;

  const time = now === null ? (showSeconds ? "--:--:--" : "--:--") : formatClock(now, { hour12, showSeconds });
  const date =
    now === null
      ? ""
      : new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(now);

  return (
    <div className={cn("flex min-w-0 flex-col items-center leading-none", className)}>
      <time
        dateTime={now === null ? undefined : new Date(now).toISOString()}
        className="font-mono text-[19px] font-medium tabular-nums tracking-[-0.02em] sm:text-[21px]"
      >
        {time}
      </time>
      <span className="mt-1 max-w-full truncate text-[11px] text-muted-foreground">
        {showDate && date ? <span className={cn(hideDateFromMd && "md:hidden")}>{date} · </span> : null}
        {timeZone || " "}
      </span>
    </div>
  );
}
