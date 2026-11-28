"use client";

import { CalendarPlus, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { countdownStore } from "@/hooks/use-countdowns";
import { deleteEvent } from "@/hooks/use-events";
import type { Countdown } from "@/types/countdown";
import type { CalendarEvent } from "@/types/event";
import { EventCard } from "./event-card";
import type { EventDialogState } from "./event-dialog";

export function EventList({
  date,
  events,
  countdowns,
  hour12,
  onOpenDialog,
}: {
  date: string;
  events: readonly CalendarEvent[];
  countdowns: readonly Countdown[];
  hour12: boolean;
  onOpenDialog: (state: NonNullable<EventDialogState>) => void;
}) {
  const [pending, setPending] = useState<CalendarEvent | null>(null);
  const linked = pending ? countdownStore.getSnapshot().some((c) => c.eventId === pending.id) : false;

  return (
    <div className="grid gap-2.5">
      <Button variant="outline" size="sm" className="justify-self-start" onClick={() => onOpenDialog({ mode: "create", date })}>
        <Plus /> Add event
      </Button>
      {events.length === 0 ? (
        <EmptyState icon={CalendarPlus} title="Nothing planned" description="Add an event to see it on the calendar." />
      ) : (
        <ul className="grid gap-2">
          {events.map((e) => (
            <EventCard
              key={e.id}
              event={e}
              hour12={hour12}
              hasCountdown={countdowns.some((c) => c.eventId === e.id)}
              onEdit={() => onOpenDialog({ mode: "edit", event: e })}
              onDelete={() => setPending(e)}
            />
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={`Delete “${pending?.title ?? ""}”?`}
        description={linked ? "A countdown follows this event. Do you want to remove it too, or keep it as a standalone countdown?" : "This can't be undone."}
        confirmLabel={linked ? "Delete both" : "Delete"}
        onConfirm={() => pending && deleteEvent(pending.id, "delete")}
        extraAction={linked ? { label: "Keep countdown", onClick: () => pending && deleteEvent(pending.id, "keep") } : undefined}
      />
    </div>
  );
}
