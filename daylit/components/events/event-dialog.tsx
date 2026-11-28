"use client";

import { useHeldValue } from "@/hooks/use-held-value";
import { Play } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useWorkspace } from "@/components/layout/workspace-context";
import { createEvent, saveEvent } from "@/hooks/use-events";
import { countdownStore } from "@/hooks/use-countdowns";
import { CATEGORY_META, EFFECTS } from "@/lib/constants";
import { hasErrors, isEffect, validateEventDraft, type EventDraft, type EventErrors } from "@/lib/validation";
import type { CalendarEffect } from "@/types/calendar";
import { EVENT_CATEGORIES, type CalendarEvent, type EventCategory } from "@/types/event";

export type EventDialogState = { mode: "create"; date: string } | { mode: "edit"; event: CalendarEvent } | null;

export function EventDialog({ state, onClose }: { state: EventDialogState; onClose: () => void }) {
  // keep the last state around so the content doesn't vanish while the dialog fades out
  const shown = useHeldValue(state);
  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title={shown?.mode === "edit" ? "Edit event" : "New event"}
        description={shown?.mode === "edit" ? "Changes are saved on this device." : "Plan something for this day."}
      >
        {shown && <EventForm key={shown.mode === "edit" ? shown.event.id : `new-${shown.date}`} state={shown} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function draftFrom(state: NonNullable<EventDialogState>): EventDraft {
  if (state.mode === "edit") {
    const e = state.event;
    return {
      title: e.title,
      description: e.description ?? "",
      date: e.date,
      startTime: e.startTime ?? "",
      endTime: e.endTime ?? "",
      allDay: e.allDay,
      category: e.category,
      color: e.color,
      celebrationEffect: e.celebrationEffect,
    };
  }
  return {
    title: "",
    description: "",
    date: state.date,
    startTime: "",
    endTime: "",
    allDay: true,
    category: "Personal",
    color: CATEGORY_META.Personal.color,
    celebrationEffect: null,
  };
}

function EventForm({ state, onClose }: { state: NonNullable<EventDialogState>; onClose: () => void }) {
  const uid = useId();
  const { playEffect } = useWorkspace();
  const [draft, setDraft] = useState<EventDraft>(() => draftFrom(state));
  const [errors, setErrors] = useState<EventErrors>({});
  const [countdown, setCountdown] = useState(
    () => state.mode === "edit" && countdownStore.getSnapshot().some((c) => c.eventId === state.event.id),
  );
  const touched = useRef({ color: state.mode === "edit", effect: state.mode === "edit" });

  const set = <K extends keyof EventDraft>(key: K, value: EventDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onCategory = (category: EventCategory) => {
    setDraft((d) => ({
      ...d,
      category,
      color: touched.current.color ? d.color : CATEGORY_META[category].color,
      // birthdays are the one place we suggest a celebration; it stays visible and removable
      celebrationEffect: !touched.current.effect && category === "Birthday" ? "balloons" : d.celebrationEffect,
    }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateEventDraft(draft);
    const clean = Object.fromEntries(Object.entries(found).filter(([, v]) => v)) as EventErrors;
    if (hasErrors(clean)) {
      setErrors(clean);
      return;
    }
    const input = {
      title: draft.title.trim(),
      description: draft.description.trim() || null,
      date: draft.date,
      allDay: draft.allDay,
      startTime: draft.allDay ? null : draft.startTime || null,
      endTime: draft.allDay ? null : draft.endTime || null,
      category: draft.category,
      color: draft.color,
      celebrationEffect: draft.celebrationEffect,
    };
    if (state.mode === "edit") saveEvent(state.event.id, input, { countdown });
    else createEvent(input, { countdown });
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DialogBody className="grid gap-3.5">
        <Field label="Title" htmlFor={`${uid}-title`} error={errors.title}>
          <Input {...fieldAria(`${uid}-title`, errors.title)} value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="Design review" autoFocus autoComplete="off" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Date" htmlFor={`${uid}-date`} error={errors.date}>
            <Input {...fieldAria(`${uid}-date`, errors.date)} type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
          <Field label="Category" htmlFor={`${uid}-cat`}>
            <Select id={`${uid}-cat`} value={draft.category} onChange={(e) => onCategory(e.target.value as EventCategory)}>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="flex items-center justify-between gap-3">
          <label htmlFor={`${uid}-allday`} className="text-[13px] font-medium">
            All day
          </label>
          <Switch id={`${uid}-allday`} checked={draft.allDay} onCheckedChange={(v) => set("allDay", v)} />
        </div>

        {!draft.allDay && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Starts" htmlFor={`${uid}-start`} error={errors.startTime}>
              <Input {...fieldAria(`${uid}-start`, errors.startTime)} type="time" value={draft.startTime} onChange={(e) => set("startTime", e.target.value)} />
            </Field>
            <Field label="Ends" htmlFor={`${uid}-end`} error={errors.endTime}>
              <Input {...fieldAria(`${uid}-end`, errors.endTime)} type="time" value={draft.endTime} onChange={(e) => set("endTime", e.target.value)} />
            </Field>
          </div>
        )}

        <Field label="Description" htmlFor={`${uid}-desc`} error={errors.description}>
          <Textarea {...fieldAria(`${uid}-desc`, errors.description)} value={draft.description} onChange={(e) => set("description", e.target.value)} className="min-h-16" rows={2} placeholder="Optional" />
        </Field>

        <div className="grid gap-1.5">
          <span id={`${uid}-color`} className="text-[12px] font-medium text-muted-foreground">
            Colour
          </span>
          <ColorPicker
            value={draft.color}
            onChange={(c) => {
              touched.current.color = true;
              set("color", c);
            }}
            label="Event colour"
          />
        </div>

        <Field label="Celebration" htmlFor={`${uid}-fx`} hint="Plays when you open this day. Normal events have none.">
          <div className="flex gap-2">
            <Select
              id={`${uid}-fx`}
              value={draft.celebrationEffect ?? ""}
              onChange={(e) => {
                touched.current.effect = true;
                set("celebrationEffect", isEffect(e.target.value) ? (e.target.value as CalendarEffect) : null);
              }}
            >
              <option value="">None</option>
              {EFFECTS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </Select>
            <Button
              variant="outline"
              size="md"
              disabled={!draft.celebrationEffect}
              onClick={() => draft.celebrationEffect && playEffect(draft.celebrationEffect)}
              aria-label="Preview celebration"
            >
              <Play /> Preview
            </Button>
          </div>
        </Field>

        <div className="flex items-start justify-between gap-3 rounded-control bg-muted px-3 py-2.5">
          <div>
            <label htmlFor={`${uid}-cd`} className="text-[13px] font-medium">
              Count down to this event
            </label>
            <p className="text-[12px] text-muted-foreground">Adds a live countdown that follows the event if you move it.</p>
          </div>
          <Switch id={`${uid}-cd`} checked={countdown} onCheckedChange={setCountdown} />
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{state.mode === "edit" ? "Save changes" : "Add event"}</Button>
      </DialogFooter>
    </form>
  );
}
