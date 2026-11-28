"use client";

import { CalendarDays, Settings } from "lucide-react";
import { LiveClock } from "@/components/clock/live-clock";
import { SoundToggle } from "@/components/settings/sound-toggle";
import { ThemeToggle } from "@/components/settings/theme-toggle";
import { Button } from "@/components/ui/button";
import { Tip } from "@/components/ui/tooltip";
import { useTodayKey } from "@/hooks/use-clock";
import { formatLongDate } from "@/lib/date-utils";
import { GITHUB_URL } from "@/lib/constants";
import { Brand, GithubMark } from "./logo";

/** Re-renders only at local midnight. */
function TodayDate() {
  const todayKey = useTodayKey();
  if (!todayKey) return <span className="invisible">Wednesday, September 30</span>;
  return <>{formatLongDate(todayKey)}</>;
}

export function Header({ onToday, onOpenSettings }: { onToday: () => void; onOpenSettings: () => void }) {
  return (
    <header className="shrink-0 border-b border-border bg-background">
      <div className="mx-auto grid max-w-[1800px] grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 px-4 py-2.5 md:grid-cols-[1fr_auto_1fr] lg:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Brand />
          <span aria-hidden className="hidden h-4 w-px bg-border md:block" />
          <span className="hidden truncate text-[13px] text-muted-foreground md:block">
            <TodayDate />
          </span>
        </div>

        <div className="order-3 col-span-2 flex justify-center md:order-none md:col-span-1">
          <LiveClock hideDateFromMd />
        </div>

        <nav aria-label="Controls" className="flex items-center justify-end gap-0.5">
          <Button variant="secondary" size="sm" onClick={onToday} className="mr-1.5">
            <CalendarDays /> Today
          </Button>
          <SoundToggle />
          <ThemeToggle />
          <Tip label="Settings">
            <Button variant="ghost" size="icon" aria-label="Open settings" onClick={onOpenSettings}>
              <Settings />
            </Button>
          </Tip>
          <Tip label="View on GitHub">
            <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" aria-label="Daylit on GitHub (opens in a new tab)">
                <GithubMark />
              </a>
            </Button>
          </Tip>
        </nav>
      </div>
    </header>
  );
}
