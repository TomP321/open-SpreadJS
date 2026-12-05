import type { Task } from '../project.ts';
import { taskBarSpan, ceilToDayForArrows } from './chart-dates.ts';
import { ganttBarKind } from './taskbar-kind.ts';
import { GANTT_DEFAULT_ROW_HEIGHT } from './chart-constants.ts';

/** The pixel rectangle of a task's bar drawing (leaf/summary/milestone), day-snapped like the bars. */
export function barGeometry(
  task: Task,
  rowTop: number,
  rowHeight: number,
  dateToX: (date: Date) => number,
):
  | { left: number; right: number; midY: number; top: number; bottom: number }
  | undefined {
  const kind = ganttBarKind(task);
  const scale = rowHeight / GANTT_DEFAULT_ROW_HEIGHT;
  if (kind === 'milestone' || kind === 'manualMilestone') {
    const at =
      task.finishDisplayed ?? task.finish ?? task.startDisplayed ?? task.start;
    if (!at) return undefined;
    const cx = dateToX(ceilToDayForArrows(at)) + 0.5;
    const cy = Math.round(rowTop + 13 * scale);
    const half = Math.max(3, 5.5 * scale);
    return {
      left: cx - half,
      right: cx + half,
      midY: cy,
      top: cy - half,
      bottom: cy + half,
    };
  }
  const span = taskBarSpan(task);
  if (!span) return undefined;
  const left = dateToX(span.start);
  const right = dateToX(span.finish);
  if (kind === 'projectSummary' || kind === 'summary') {
    // The connector lands on the summary's horizontal line (its top pixel).
    const lineY = Math.round(rowTop + 10 * scale);
    return { left, right, midY: lineY + 1.5, top: lineY, bottom: lineY + 2 };
  }
  const barTop = Math.round(rowTop + 10 * scale);
  const barHeight = Math.max(5, Math.round(11 * scale));
  return {
    left,
    right,
    midY: barTop + barHeight / 2,
    top: barTop,
    bottom: barTop + barHeight,
  };
}
