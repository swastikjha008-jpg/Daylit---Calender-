"use client";

import { useNow } from "@/hooks/use-clock";
import { isCountdownDone, sortCountdowns } from "@/lib/countdown-utils";
import type { Countdown } from "@/types/countdown";
import { CountdownCard } from "./countdown-card";

/** The two soonest countdowns (pinned first), always visible above the tabs. */
export function NextUp({ countdowns, onOpen }: { countdowns: readonly Countdown[]; onOpen: () => void }) {
  const now = useNow();
  if (now === null) return null;
  const upcoming = sortCountdowns(countdowns, now)
    .filter((c) => !isCountdownDone(c, now))
    .slice(0, 2);
  if (!upcoming.length) return null;
  return (
    <section aria-label="Next countdowns" className="grid gap-1.5 px-4 pb-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Next up</h3>
        <button type="button" onClick={onOpen} className="rounded-sm text-[12px] text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring">
          All countdowns
        </button>
      </div>
      <ul className="grid gap-2">
        {upcoming.map((c, i) => (
          <CountdownCard key={c.id} countdown={c} now={now} compact className={i > 0 ? "hidden lg:block" : undefined} />
        ))}
      </ul>
    </section>
  );
}
