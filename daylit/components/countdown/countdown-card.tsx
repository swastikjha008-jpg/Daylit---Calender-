"use client";

import { CheckCircle2, Link2, Pencil, Pin, PinOff, Sparkles, Trash2 } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ItemMenu } from "@/components/ui/item-menu";
import { toggleCountdownPin } from "@/hooks/use-countdowns";
import { effectLabel } from "@/lib/constants";
import { isCountdownDone, targetMs } from "@/lib/countdown-utils";
import { cn } from "@/lib/utils";
import type { Countdown } from "@/types/countdown";
import { CountdownDisplay } from "./countdown-display";

function targetLabel(c: Countdown): string {
  const d = new Date(c.targetAt);
  const dateOnly = d.getHours() === 0 && d.getMinutes() === 0;
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(dateOnly ? {} : { hour: "numeric", minute: "2-digit" }),
  }).format(d);
}

export function CountdownCard({
  countdown,
  now,
  compact = false,
  onEdit,
  onDelete,
  className,
}: {
  countdown: Countdown;
  now: number;
  compact?: boolean;
  className?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const done = isCountdownDone(countdown, now);
  return (
    <li className={cn("relative overflow-hidden rounded-panel border bg-card", compact ? "p-2.5" : "p-3", countdown.isPinned && !done ? "border-sun/50" : "border-border", className)}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ background: countdown.color, opacity: done ? 0.35 : 1 }} />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className={cn("flex items-center gap-1.5 truncate font-semibold tracking-[-0.01em]", compact ? "text-[13px]" : "text-[14px]")}>
            {countdown.isPinned && <Pin aria-label="Pinned" className="size-3 shrink-0 text-sun-text" />}
            <span className="truncate">{countdown.title}</span>
          </h3>
          <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">{targetLabel(countdown)}</p>
        </div>
        {onEdit && onDelete && (
          <div className="-mr-1 -mt-0.5 shrink-0">
            <ItemMenu label={`Actions for ${countdown.title}`}>
              <DropdownMenuItem onSelect={() => toggleCountdownPin(countdown.id)}>
                {countdown.isPinned ? <PinOff /> : <Pin />} {countdown.isPinned ? "Unpin" : "Pin to top"}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onEdit}>
                <Pencil /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem destructive onSelect={onDelete}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            </ItemMenu>
          </div>
        )}
      </div>

      <div className={compact ? "mt-2" : "mt-3"}>
        {done ? (
          <p className="flex items-center gap-1.5 text-[13px] font-medium text-success">
            <CheckCircle2 aria-hidden className="size-4" /> Reached
          </p>
        ) : (
          <CountdownDisplay targetMs={targetMs(countdown)} now={now} compact={compact} />
        )}
      </div>

      {!compact && (countdown.eventId || countdown.celebrationEffect) && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
          {countdown.eventId && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
              <Link2 aria-hidden className="size-3" /> Follows event
            </span>
          )}
          {countdown.celebrationEffect && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sun-soft px-2 py-0.5 text-sun-text">
              <Sparkles aria-hidden className="size-3" /> {effectLabel(countdown.celebrationEffect)} at zero
            </span>
          )}
        </div>
      )}
    </li>
  );
}
