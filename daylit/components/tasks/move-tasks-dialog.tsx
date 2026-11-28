"use client";

import { useHeldValue } from "@/hooks/use-held-value";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, fieldAria } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { moveTasksToDate } from "@/hooks/use-tasks";
import { addDaysToKey, isValidDateKey } from "@/lib/date-utils";

export interface MoveTasksState {
  ids: string[];
  from: string;
  label: string;
}

export function MoveTasksDialog({ state, onClose }: { state: MoveTasksState | null; onClose: () => void }) {
  const shown = useHeldValue(state);
  return (
    <Dialog open={state !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent title="Move to another date" description={shown?.label}>
        {shown && <MoveForm key={shown.ids.join(",")} state={shown} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

function MoveForm({ state, onClose }: { state: MoveTasksState; onClose: () => void }) {
  const uid = useId();
  const [date, setDate] = useState(addDaysToKey(state.from, 1));
  const [error, setError] = useState<string>();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidDateKey(date)) return setError("Choose a valid date.");
    if (date === state.from) return setError("Pick a different day.");
    moveTasksToDate(state.ids, date);
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <DialogBody className="grid gap-3">
        <Field label="New date" htmlFor={`${uid}-date`} error={error}>
          <Input {...fieldAria(`${uid}-date`, error)} type="date" value={date} onChange={(e) => { setDate(e.target.value); setError(undefined); }} autoFocus />
        </Field>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setDate(addDaysToKey(state.from, 1))}>
            Next day
          </Button>
          <Button variant="outline" size="sm" onClick={() => setDate(addDaysToKey(state.from, 7))}>
            Next week
          </Button>
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Move</Button>
      </DialogFooter>
    </form>
  );
}
