"use client";

import { Hourglass, ListTodo, CalendarDays, PanelRightClose, Play, StickyNote } from "lucide-react";
import { useMemo, useState } from "react";
import { CountdownDialog, type CountdownDialogState } from "@/components/countdown/countdown-dialog";
import { CountdownList } from "@/components/countdown/countdown-list";
import { NextUp } from "@/components/countdown/next-up";
import { EventDialog, type EventDialogState } from "@/components/events/event-dialog";
import { EventList } from "@/components/events/event-list";
import { useWorkspace } from "@/components/layout/workspace-context";
import { NoteEditor, type NoteDialogState } from "@/components/notes/note-editor";
import { NoteList } from "@/components/notes/note-list";
import { TaskList } from "@/components/tasks/task-list";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { festivalsOn } from "@/components/ui/magic-calendar";
import { useCountdowns } from "@/hooks/use-countdowns";
import { useEvents } from "@/hooks/use-events";
import { useNotes } from "@/hooks/use-notes";
import { usePreferences } from "@/hooks/use-preferences";
import { useTasks } from "@/hooks/use-tasks";
import { effectLabel } from "@/lib/constants";
import { formatLongDate, parseDateKey, relativeDayLabel, toDateKey } from "@/lib/date-utils";
import { cn } from "@/lib/utils";

type TabId = "events" | "tasks" | "notes" | "countdowns";
const NONE: never[] = [];

function Count({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-foreground/10 px-1.5 text-[10.5px] font-semibold tabular-nums leading-[16px]">{children}</span>;
}

/**
 * Everything about the selected day, in one compact column: the date and its festivals, the next countdowns,
 * then Events, Tasks, Notes and Countdowns as tabs so nothing crowds.
 */
export function DateDetailsPanel({ onCollapse, className }: { onCollapse?: () => void; className?: string }) {
  const { selectedKey, todayKey, playEffect } = useWorkspace();
  const { preferences } = usePreferences();
  const { byDate: eventsByDate } = useEvents();
  const { byDate: notesByDate } = useNotes();
  const { byDate: tasksByDate } = useTasks();
  const countdowns = useCountdowns();

  const [tab, setTab] = useState<TabId>("events");
  const [eventDialog, setEventDialog] = useState<EventDialogState>(null);
  const [noteDialog, setNoteDialog] = useState<NoteDialogState>(null);
  const [countdownDialog, setCountdownDialog] = useState<CountdownDialogState>(null);

  const events = eventsByDate.get(selectedKey) ?? NONE;
  const notes = notesByDate.get(selectedKey) ?? NONE;
  const tasks = tasksByDate.get(selectedKey) ?? NONE;
  const dayCountdowns = useMemo(() => countdowns.filter((c) => toDateKey(new Date(c.targetAt)) === selectedKey), [countdowns, selectedKey]);
  const activeCountdowns = countdowns.length;

  const festivals = useMemo(() => {
    const p = parseDateKey(selectedKey);
    return p ? festivalsOn(p.y, p.m, p.d) : [];
  }, [selectedKey]);

  const tasksDone = tasks.filter((t) => t.completed).length;
  const today = selectedKey === todayKey;
  const p = parseDateKey(selectedKey);

  return (
    <section aria-label={`Details for ${formatLongDate(selectedKey, true)}`} className={cn("flex min-h-0 flex-col bg-card", className)}>
      <header className="px-4 pb-3 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={cn("text-[11px] font-semibold uppercase tracking-[0.08em]", today ? "text-sun-text" : "text-muted-foreground")}>
              {relativeDayLabel(selectedKey, todayKey)}
            </p>
            <h2 className="mt-0.5 text-[22px] font-semibold leading-tight tracking-[-0.03em]">{formatLongDate(selectedKey)}</h2>
            <p className="text-[12.5px] text-muted-foreground">{p?.y}</p>
          </div>
          {onCollapse && (
            <Button variant="ghost" size="icon-sm" aria-label="Hide details panel" onClick={onCollapse} className="-mr-1 text-muted-foreground">
              <PanelRightClose />
            </Button>
          )}
        </div>
        {festivals.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Celebrations on this day">
            {festivals.map((f) => (
              <li key={f.title} className="inline-flex items-center gap-1 rounded-full bg-sun-soft py-0.5 pl-2.5 pr-1 text-[12px] font-medium text-sun-text">
                <span aria-hidden className="size-1.5 rounded-full" style={{ background: f.color }} />
                {f.title}
                <Button variant="ghost" size="icon-sm" className="size-5 rounded-full text-sun-text" aria-label={`Replay ${f.title} (${effectLabel(f.effect)})`} onClick={() => playEffect(f.effect)}>
                  <Play className="!size-3" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </header>

      <NextUp countdowns={countdowns} onOpen={() => setTab("countdowns")} />

      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} className="flex min-h-0 flex-1 flex-col">
        <div className="@container px-4 pb-2">
          <TabsList aria-label="Day details">
            <TabsTrigger value="events" aria-label={`Events, ${events.length}`}>
              <CalendarDays aria-hidden className="size-3.5 shrink-0" />
              <span className="hidden @[340px]:inline">Events</span>
              {events.length > 0 && <Count>{events.length}</Count>}
            </TabsTrigger>
            <TabsTrigger value="tasks" aria-label={`Tasks, ${tasksDone} of ${tasks.length} done`}>
              <ListTodo aria-hidden className="size-3.5 shrink-0" />
              <span className="hidden @[340px]:inline">Tasks</span>
              {tasks.length > 0 && <Count>{tasksDone}/{tasks.length}</Count>}
            </TabsTrigger>
            <TabsTrigger value="notes" aria-label={`Notes, ${notes.length}`}>
              <StickyNote aria-hidden className="size-3.5 shrink-0" />
              <span className="hidden @[340px]:inline">Notes</span>
              {notes.length > 0 && <Count>{notes.length}</Count>}
            </TabsTrigger>
            <TabsTrigger value="countdowns" aria-label={`Countdowns, ${activeCountdowns}${dayCountdowns.length ? `, ${dayCountdowns.length} on this day` : ""}`}>
              <Hourglass aria-hidden className="size-3.5 shrink-0" />
              <span className="hidden @[340px]:inline">Timers</span>
              {activeCountdowns > 0 && <Count>{activeCountdowns}</Count>}
            </TabsTrigger>
          </TabsList>
        </div>
        <div className="dl-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-1">
          <TabsContent value="events">
            <EventList date={selectedKey} events={events} countdowns={countdowns} hour12={preferences.hour12} onOpenDialog={setEventDialog} />
          </TabsContent>
          <TabsContent value="tasks">
            <TaskList date={selectedKey} tasks={tasks} showCompleted={preferences.showCompletedTasks} />
          </TabsContent>
          <TabsContent value="notes">
            <NoteList date={selectedKey} notes={notes} onOpenDialog={setNoteDialog} />
          </TabsContent>
          <TabsContent value="countdowns">
            <CountdownList selectedKey={selectedKey} countdowns={countdowns} onOpenDialog={setCountdownDialog} />
          </TabsContent>
        </div>
      </Tabs>

      <EventDialog state={eventDialog} onClose={() => setEventDialog(null)} />
      <NoteEditor state={noteDialog} onClose={() => setNoteDialog(null)} />
      <CountdownDialog state={countdownDialog} onClose={() => setCountdownDialog(null)} />
    </section>
  );
}
