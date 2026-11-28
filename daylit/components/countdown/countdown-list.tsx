"use client";

import { Hourglass, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { useNow } from "@/hooks/use-clock";
import { deleteCountdown } from "@/hooks/use-countdowns";
import { isCountdownDone, sortCountdowns } from "@/lib/countdown-utils";
import { toDateKey } from "@/lib/date-utils";
import type { Countdown } from "@/types/countdown";
import { CountdownCard } from "./countdown-card";
import type { CountdownDialogState } from "./countdown-dialog";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{title}</h3>
      <ul className="grid gap-2">{children}</ul>
    </section>
  );
}

export function CountdownList({
  selectedKey,
  countdowns,
  onOpenDialog,
}: {
  selectedKey: string;
  countdowns: readonly Countdown[];
  onOpenDialog: (state: NonNullable<CountdownDialogState>) => void;
}) {
  // one read of the shared clock per list; the cards below are plain props
  const now = useNow() ?? 0;
  const [pending, setPending] = useState<Countdown | null>(null);

  const sorted = sortCountdowns(countdowns, now);
  const onDay = sorted.filter((c) => toDateKey(new Date(c.targetAt)) === selectedKey);
  const rest = sorted.filter((c) => !onDay.includes(c));
  const upcoming = rest.filter((c) => !isCountdownDone(c, now));
  const finished = rest.filter((c) => isCountdownDone(c, now));

  const card = (c: Countdown) => (
    <CountdownCard key={c.id} countdown={c} now={now} onEdit={() => onOpenDialog({ mode: "edit", countdown: c })} onDelete={() => setPending(c)} />
  );

  return (
    <div className="grid gap-3">
      <Button variant="outline" size="sm" className="justify-self-start" onClick={() => onOpenDialog({ mode: "create", date: selectedKey })}>
        <Plus /> New countdown
      </Button>
      {countdowns.length === 0 ? (
        <EmptyState icon={Hourglass} title="No countdowns" description="Count down to a birthday, an exam, a launch or a trip." />
      ) : (
        <>
          {onDay.length > 0 && <Group title="On this day">{onDay.map(card)}</Group>}
          {upcoming.length > 0 && <Group title="Upcoming">{upcoming.map(card)}</Group>}
          {finished.length > 0 && <Group title="Finished">{finished.map(card)}</Group>}
        </>
      )}
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={`Delete “${pending?.title ?? ""}”?`}
        description={pending?.eventId ? "The event stays on your calendar; only the countdown is removed." : "This can't be undone."}
        onConfirm={() => pending && deleteCountdown(pending.id)}
      />
    </div>
  );
}
