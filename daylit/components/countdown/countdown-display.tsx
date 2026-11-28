import { getRemaining, pad2 } from "@/lib/countdown-utils";
import { cn } from "@/lib/utils";

const UNITS = ["days", "hours", "minutes", "seconds"] as const;
const SHORT = { days: "days", hours: "hrs", minutes: "min", seconds: "sec" } as const;

/** Tabular digits with quiet separators. Plain text, no per-digit animation, so a tick costs almost nothing. */
export function CountdownDisplay({ targetMs, now, compact = false }: { targetMs: number; now: number; compact?: boolean }) {
  const r = getRemaining(targetMs, now);
  const spoken = `${r.days} days, ${r.hours} hours, ${r.minutes} minutes and ${r.seconds} seconds remaining`;
  return (
    <div>
      <span className="sr-only">{spoken}</span>
      <div aria-hidden className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-baseline text-center">
        {UNITS.map((u, i) => (
          <div key={u} className="contents">
            {i > 0 && <span className={cn("px-0.5 font-mono text-muted-foreground/50", compact ? "text-[15px]" : "text-[20px]")}>:</span>}
            <div>
              <div className={cn("font-mono font-medium tabular-nums tracking-[-0.03em]", compact ? "text-[18px]" : "text-[26px]")}>{pad2(r[u])}</div>
              <div className="mt-0.5 text-[10px] uppercase tracking-[0.08em] text-muted-foreground">{SHORT[u]}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
