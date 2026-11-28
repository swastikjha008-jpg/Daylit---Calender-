"use client";

import { Hourglass, Pencil, Play, Sparkles, Trash2 } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ItemMenu } from "@/components/ui/item-menu";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/components/layout/workspace-context";
import { CATEGORY_META, effectLabel } from "@/lib/constants";
import { formatTimeOfDay } from "@/lib/date-utils";
import type { CalendarEvent } from "@/types/event";

export function eventTimeLabel(e: CalendarEvent, hour12: boolean): string {
  if (e.allDay) return "All day";
  if (e.startTime && e.endTime) return `${formatTimeOfDay(e.startTime, hour12)} – ${formatTimeOfDay(e.endTime, hour12)}`;
  if (e.startTime) return formatTimeOfDay(e.startTime, hour12);
  return "No time set";
}

export function EventCard({
  event,
  hour12,
  hasCountdown,
  onEdit,
  onDelete,
}: {
  event: CalendarEvent;
  hour12: boolean;
  hasCountdown: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { playEffect } = useWorkspace();
  const Icon = CATEGORY_META[event.category].icon;
  return (
    <li className="group relative flex gap-3 rounded-panel border border-border bg-card p-3 pl-4">
      <span aria-hidden className="absolute inset-y-3 left-1.5 w-[3px] rounded-full" style={{ background: event.color }} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-semibold tracking-[-0.01em]">{event.title}</h3>
            <p className="mt-0.5 font-mono text-[11.5px] tabular-nums text-muted-foreground">{eventTimeLabel(event, hour12)}</p>
          </div>
          <ItemMenu label={`Actions for ${event.title}`}>
            <DropdownMenuItem onSelect={onEdit}>
              <Pencil /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem destructive onSelect={onDelete}>
              <Trash2 /> Delete
            </DropdownMenuItem>
          </ItemMenu>
        </div>
        {event.description && <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">{event.description}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
            <Icon aria-hidden className="size-3" /> {event.category}
          </span>
          {hasCountdown && (
            <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5">
              <Hourglass aria-hidden className="size-3" /> Countdown
            </span>
          )}
          {event.celebrationEffect && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-sun-soft py-0.5 pl-2 pr-0.5 text-sun-text">
              <Sparkles aria-hidden className="size-3" /> {effectLabel(event.celebrationEffect)}
              <Button
                variant="ghost"
                size="icon-sm"
                className="ml-0.5 size-5 rounded-full text-sun-text"
                aria-label={`Replay ${effectLabel(event.celebrationEffect)} for ${event.title}`}
                onClick={() => event.celebrationEffect && playEffect(event.celebrationEffect)}
              >
                <Play className="!size-3" />
              </Button>
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
