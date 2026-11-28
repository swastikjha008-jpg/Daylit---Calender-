import { CheckCheck, Hourglass, ListChecks, StickyNote } from "lucide-react";
import type { DayInfo } from "@/lib/calendar-utils";

const CHIP = "flex h-[15px] min-w-0 items-center gap-1 truncate rounded-[4px] px-1 text-[10.5px] font-medium leading-none";

/**
 * What sits under a day number. On small screens: a few tiny marks, each a different shape (dot = event,
 * square = note, ring = tasks, diamond = countdown). On wide screens: event titles. The cell's own
 * accessible label already says the same in words, so everything here is hidden from screen readers.
 */
export function DayIndicators({
  info,
  festivals,
  roomy,
  rowHeight,
}: {
  info: DayInfo | undefined;
  festivals: { title: string; color: string }[];
  roomy: boolean;
  rowHeight: number;
}) {
  if (!info && !festivals.length) return null;
  const events = info?.events ?? [];
  const hasStatus = !!info && (info.notes > 0 || info.tasksTotal > 0 || info.countdowns > 0);

  if (!roomy) {
    if (!events.length && !hasStatus) return null;
    return (
      <div aria-hidden className="flex h-2 items-center justify-center gap-[3px]" style={{ color: "var(--fg3)" }}>
        {events.slice(0, 2).map((e) => (
          <span key={e.id} className="size-[5px] rounded-full" style={{ background: e.color }} />
        ))}
        {info && info.notes > 0 && <span className="size-[5px] rounded-[1px] bg-current" />}
        {info && info.tasksTotal > 0 && (
          <span className="size-[6px] rounded-full border-[1.5px] border-current" style={info.tasksDone === info.tasksTotal ? { background: "currentColor" } : undefined} />
        )}
        {info && info.countdowns > 0 && <span className="size-[5px] rotate-45 bg-current" />}
      </div>
    );
  }

  // titles that fit: festival first (it celebrates), then personal events
  const shownFestivals = festivals.filter((f) => !events.some((e) => e.title === f.title));
  const slots = Math.max(1, Math.floor((rowHeight - 46) / 17));
  const statusSlot = hasStatus ? 1 : 0;
  const titleSlots = Math.max(1, slots - statusSlot);
  const items = [
    ...shownFestivals.slice(0, 1).map((f) => ({ key: `f-${f.title}`, title: f.title, color: f.color, festival: true })),
    ...events.map((e) => ({ key: e.id, title: e.title, color: e.color, festival: false })),
  ];
  const overflow = items.length > titleSlots ? items.length - (titleSlots - 1) : 0;
  const shown = overflow ? items.slice(0, titleSlots - 1) : items;

  return (
    <div aria-hidden className="flex min-w-0 flex-col gap-[2px] text-left">
      {shown.map((it) => (
        <div
          key={it.key}
          className={CHIP}
          style={
            it.festival
              ? { color: "var(--fg2)" }
              : { background: `color-mix(in srgb, ${it.color} 18%, transparent)`, color: "var(--fg)", boxShadow: `inset 2px 0 0 ${it.color}`, paddingLeft: 6 }
          }
        >
          {it.festival && <span className="size-[5px] shrink-0 rounded-full" style={{ background: it.color }} />}
          <span className="truncate">{it.title}</span>
        </div>
      ))}
      {overflow > 0 && (
        <div className={CHIP} style={{ color: "var(--fg3)" }}>
          +{overflow} more
        </div>
      )}
      {hasStatus && info && (
        <div className="flex h-[15px] items-center gap-2 text-[10px] font-medium leading-none" style={{ color: "var(--fg3)" }}>
          {info.notes > 0 && (
            <span className="flex items-center gap-0.5">
              <StickyNote className="size-2.5" /> {info.notes}
            </span>
          )}
          {info.tasksTotal > 0 && (
            <span className="flex items-center gap-0.5">
              {info.tasksDone === info.tasksTotal ? <CheckCheck className="size-2.5" /> : <ListChecks className="size-2.5" />}
              {info.tasksDone}/{info.tasksTotal}
            </span>
          )}
          {info.countdowns > 0 && (
            <span className="flex items-center gap-0.5">
              <Hourglass className="size-2.5" /> {info.countdowns}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
