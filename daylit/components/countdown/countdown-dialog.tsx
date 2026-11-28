"use client";

import { useHeldValue } from "@/hooks/use-held-value";
import { Play } from "lucide-react";
import { useId, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace-context";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { createCountdown, saveCountdown } from "@/hooks/use-countdowns";
import { EFFECTS, EVENT_COLORS } from "@/lib/constants";
import { targetAtFor } from "@/lib/countdown-utils";
import { dateFromKey, toDateKey } from "@/lib/date-utils";
import { hasErrors, isEffect, validateCountdownDraft, type CountdownErrors } from "@/lib/validation";
import type { CalendarEffect } from "@/types/calendar";
import type { Countdown } from "@/types/countdown";

export type CountdownDialogState = { mode: "create"; date: string } | { mode: "edit"; countdown: Countdown } | null;

export function CountdownDialog({ state, onClose }: { state: CountdownDialogState; onClose: () => void }) {
  const shown = useHeldValue(state);
  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title={shown?.mode === "edit" ? "Edit countdown" : "New countdown"}
        description="Counts down to an exact moment, even while this tab is asleep."
      >
        {shown && <CountdownForm key={shown.mode === "edit" ? shown.countdown.id : `new-${shown.date}`} state={shown} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function CountdownForm({ state, onClose }: { state: NonNullable<CountdownDialogState>; onClose: () => void }) {
  const uid = useId();
  const { playEffect } = useWorkspace();
  const existing = state.mode === "edit" ? state.countdown : null;
  const linked = Boolean(existing?.eventId);

  const initialTarget = existing ? new Date(existing.targetAt) : null;
  const initialDate = initialTarget ? toDateKey(initialTarget) : state.mode === "create" ? state.date : "";
  const initialTime = initialTarget && (initialTarget.getHours() || initialTarget.getMinutes()) ? `${pad(initialTarget.getHours())}:${pad(initialTarget.getMinutes())}` : "";

  const [title, setTitle] = useState(existing?.title ?? "");
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [color, setColor] = useState(existing?.color ?? EVENT_COLORS[0].value);
  const [effect, setEffect] = useState<CalendarEffect | null>(existing?.celebrationEffect ?? null);
  const [pinned, setPinned] = useState(existing?.isPinned ?? false);
  const [errors, setErrors] = useState<CountdownErrors>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (existing && linked) {
      // title and moment follow the event; only the look and celebration are editable here
      saveCountdown(existing.id, { title: existing.title, targetAt: existing.targetAt, color, isPinned: pinned, celebrationEffect: effect });
      return onClose();
    }
    const unchanged = existing !== null && date === initialDate && time === initialTime;
    const found = validateCountdownDraft(
      { title, date, time, color },
      (d, t) => (unchanged ? Number.POSITIVE_INFINITY : dateFromKey(d, t || null).getTime()),
      Date.now(),
    );
    if (hasErrors(found)) return setErrors(found);
    const input = { title: title.trim(), targetAt: targetAtFor(date, time || null), color, isPinned: pinned, celebrationEffect: effect };
    if (existing) saveCountdown(existing.id, input);
    else createCountdown(input);
    onClose();
  };

  const clear = (k: keyof CountdownErrors) => setErrors((x) => ({ ...x, [k]: undefined }));

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DialogBody className="grid gap-4">
        {linked && (
          <p className="rounded-control bg-muted px-3 py-2 text-[12.5px] text-muted-foreground">
            This countdown follows its event. Edit the event to change the name or time.
          </p>
        )}
        <Field label="Name" htmlFor={`${uid}-title`} error={errors.title}>
          <Input {...fieldAria(`${uid}-title`, errors.title)} value={title} disabled={linked} onChange={(e) => { setTitle(e.target.value); clear("title"); }} placeholder="Next exam" autoFocus={!linked} autoComplete="off" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date" htmlFor={`${uid}-date`} error={errors.date}>
            <Input {...fieldAria(`${uid}-date`, errors.date)} type="date" value={date} disabled={linked} onChange={(e) => { setDate(e.target.value); clear("date"); }} />
          </Field>
          <Field label="Time (optional)" htmlFor={`${uid}-time`} error={errors.time} hint={time ? undefined : "Blank means the start of the day."}>
            <Input {...fieldAria(`${uid}-time`, errors.time, time ? undefined : "x")} type="time" value={time} disabled={linked} onChange={(e) => { setTime(e.target.value); clear("time"); }} />
          </Field>
        </div>
        <div className="grid gap-1.5">
          <span className="text-[12px] font-medium text-muted-foreground">Colour</span>
          <ColorPicker value={color} onChange={setColor} label="Countdown colour" />
        </div>
        <Field label="Celebrate at zero" htmlFor={`${uid}-fx`} hint="Plays once if the countdown ends while Daylit is open.">
          <div className="flex gap-2">
            <Select id={`${uid}-fx`} value={effect ?? ""} onChange={(e) => setEffect(isEffect(e.target.value) ? (e.target.value as CalendarEffect) : null)}>
              <option value="">None</option>
              {EFFECTS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </Select>
            <Button variant="outline" disabled={!effect} onClick={() => effect && playEffect(effect)} aria-label="Preview celebration">
              <Play /> Preview
            </Button>
          </div>
        </Field>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor={`${uid}-pin`} className="text-[13px] font-medium">
            Pin to the top
          </label>
          <Switch id={`${uid}-pin`} checked={pinned} onCheckedChange={setPinned} />
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{existing ? "Save countdown" : "Start countdown"}</Button>
      </DialogFooter>
    </form>
  );
}
