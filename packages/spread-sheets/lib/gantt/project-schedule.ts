import { visitManual } from './project-manual.ts';
import { rollUp } from './project-rollup.ts';
import { visitSummary } from './project-summary.ts';
import { projectState } from './project-state.ts';
import type { Project } from './project.ts';
import { addTaskTime, addWorkingTime } from './work-time.ts';
import { TaskDependency } from './dependency.ts';
import { Task } from './task.ts';
import { hasDate } from './project-types.ts';
import { isAncestor } from './project-ancestry.ts';

export function runSchedule(this: Project, force = false, self?: Task): void {
  const state = projectState(this);
  if (state.suspended) {
    // Trial-observed (probe 2 S7 and the comparison `schedule` cases): while the schedule is
    // suspended the propagation is deferred, but the edited task's own bar is still refreshed.
    state.dirty = true;
    if (self) state.refreshSelf(self);
    return;
  }
  if (state.deferred && !force) return;
  state.deferred = false;
  state.dirty = false;
  const calendar = state.calendarValue;
  const predecessors = new Map<Task, TaskDependency<Task>[]>();
  for (const link of state.linkList) {
    const list = predecessors.get(link.to);
    if (list) list.push(link);
    else predecessors.set(link.to, [link]);
  }
  // The raw project start is the baseline; each task snaps itself when it has a duration.
  const projectBaseline = new Date(state.startValue);
  const done = new Set<Task>();
  /** Baseline a child inherits: its summary's own bar start, or the day of its finish. */
  const inherited = (task: Task, fallback: Date): Date => {
    const parent = task.parent;
    if (!parent || parent === this.root) return projectBaseline;
    return baselineUnder(parent, fallback);
  };
  /** Baseline the children of `parent` inherit from it. */
  const baselineUnder = (parent: Task, fallback: Date): Date => {
    if (parent === this.root) return fallback;
    const own =
      parent._layout() ??
      (hasDate(parent.finish)
        ? this.dayTime(parent.finish, this.calendarSettings.defaultStartTime)
        : undefined);
    return own ?? fallback;
  };
  /** Earliest starts imposed by the task's predecessors. */
  const constraints = (task: Task, baseline: Date): Date[] => {
    const out: Date[] = [];
    for (const link of predecessors.get(task) ?? []) {
      if (isAncestor(link.from, task) || isAncestor(task, link.from)) continue;
      visit(link.from, inherited(link.from, baseline));
      const anchor = link.type[0] === 'F' ? link.from.finish : link.from.start;
      if (!hasDate(anchor)) continue;
      // Trial probe 11: `TaskDependency.lag` is stored by the trial but never applied — every
      // unit, sign and the fourth constructor argument leave the dates identical to a lag-free
      // link — so the constraint uses the raw predecessor edge.
      let edge = new Date(anchor.getTime());
      // Finish-to-* links fix the task's finish, so its start is computed backwards.
      if (link.type[1] === 'F')
        edge = addWorkingTime(calendar, edge, -(task.duration?.time ?? 0));
      out.push(edge);
    }
    return out;
  };
  const visit = (task: Task, baseline: Date): void => {
    if (done.has(task)) return;
    done.add(task);
    const children = task._childList();
    if (task === this.root) {
      for (const child of children) visit(child, baseline);
      if (!children.length) {
        task._setDates(new Date(state.startValue), new Date(state.startValue));
        task._setDuration(this.mapping.parseDuration(0));
        task._setComplete(0);
        return;
      }
      rollUp(this, calendar, task);
      task._setLayout(hasDate(task.start) ? task.start : undefined);
      return;
    }
    if (task.mode === 'Manual') {
      visitManual(
        this,
        calendar,
        task,
        children,
        baseline,
        visit,
        baselineUnder,
      );
      return;
    }
    if (task.isSummary) {
      visitSummary(
        this,
        calendar,
        task,
        children,
        baseline,
        visit,
        baselineUnder,
        constraints,
      );
      return;
    }
    // Trial-observed: an automatic leaf always carries a duration; a cleared or missing one
    // becomes the default day (`leaf:finishClearUnpinned`, `leaf:durationNullDefault`).
    if (!task.duration)
      task._setDuration(this.mapping.parseDuration(1) ?? undefined);
    const durationTime = task.duration?.time ?? 0;
    let start = new Date(
      Math.max(
        baseline.getTime(),
        ...constraints(task, baseline).map((date) => date.getTime()),
      ),
    );
    // A zero-duration bar sits on the raw edge; a bar with length snaps to a working slot.
    if (durationTime > 0) start = this.workingSlot(start);
    task._setLayout(start);
    task._setDates(start, addTaskTime(calendar, start, durationTime));
  };
  visit(this.root, projectBaseline);
}
