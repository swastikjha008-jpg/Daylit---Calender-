import { describe, expect, it } from "vitest";
import { filterTasks, nextOrder, sortTasks, taskProgress } from "@/lib/task-utils";

const t = (order: number, completed: boolean, createdAt = "2026-01-01T00:00:00Z") => ({ order, completed, createdAt });

describe("task maths", () => {
  it("counts progress", () => {
    expect(taskProgress([t(0, true), t(1, false), t(2, true), t(3, true)])).toEqual({ total: 4, done: 3, ratio: 0.75 });
  });
  it("handles an empty day", () => {
    expect(taskProgress([])).toEqual({ total: 0, done: 0, ratio: 0 });
  });
  it("filters all, pending and completed", () => {
    const list = [t(0, true), t(1, false), t(2, false)];
    expect(filterTasks(list, "all")).toHaveLength(3);
    expect(filterTasks(list, "pending")).toHaveLength(2);
    expect(filterTasks(list, "completed")).toHaveLength(1);
  });
  it("sorts by order, then creation time", () => {
    const sorted = sortTasks([t(2, false), t(0, false, "b"), t(0, false, "a")]);
    expect(sorted.map((x) => `${x.order}${x.createdAt}`)).toEqual(["0a", "0b", "2" + "2026-01-01T00:00:00Z"]);
  });
  it("numbers the next task after the last", () => {
    expect(nextOrder([])).toBe(0);
    expect(nextOrder([{ order: 0 }, { order: 4 }])).toBe(5);
  });
});
