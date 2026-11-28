import { Progress } from "@/components/ui/progress";
import type { TaskProgress as Progress_ } from "@/lib/task-utils";

/** "2/5" and a slim bar. The bar is decorative for screen readers; the fraction says it all. */
export function TaskProgress({ progress }: { progress: Progress_ }) {
  if (progress.total === 0) return null;
  return (
    <div className="flex items-center gap-3">
      <Progress value={progress.ratio * 100} aria-label="Tasks completed today" className="w-auto flex-1" />
      <span className="font-mono text-[12px] tabular-nums text-muted-foreground">
        {progress.done}/{progress.total}
      </span>
    </div>
  );
}
