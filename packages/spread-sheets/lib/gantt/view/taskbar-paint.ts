import type { Task } from '../project.ts';
import { ganttBarKind } from './taskbar-kind.ts';
import {
  barStart,
  barFinish,
  ceilToDay,
  taskBarSpan,
  barDateLabel,
} from './chart-dates.ts';
import {
  GANTT_DEFAULT_ROW_HEIGHT,
  GANTT_COLORS,
  HEADER_FONT,
} from './chart-constants.ts';

const COLORS = {
  task: '#8ABBED',
  taskProgress: '#3B87D4',
  summary: '#545454',
  projectSummary: '#B6B6B6',
  manual: '#74CCD4',
  manualEdge: '#2BA3AD',
  milestone: '#636363',
  manualMilestone: '#2BA3AD',
};

/** Paints one task's bar. Trial geometry at the 30px default row: leaf bars are 11px tall at
 * rowTop + 10; summary bars are a 2px line at rowTop + 10 with 10px caps hanging at both ends
 * (the caps reach 1px past the line); milestone diamonds are 7x10 with their top at rowTop + 8. */
export function drawTaskbar(
  ctx: CanvasRenderingContext2D,
  task: Task,
  rowTop: number,
  rowHeight: number,
  dateToX: (date: Date) => number,
): void {
  const kind = ganttBarKind(task);
  const scale = rowHeight / GANTT_DEFAULT_ROW_HEIGHT;
  const barTop = Math.round(rowTop + 10 * scale);
  const span = taskBarSpan(task);

  if (kind === 'projectSummary' || kind === 'summary') {
    if (!span) return;
    const color =
      kind === 'projectSummary' ? COLORS.projectSummary : COLORS.summary;
    const left = dateToX(span.start);
    const right = dateToX(span.finish);
    if (right < left) return;
    const capHeight = Math.max(4, Math.round(11 * scale));
    ctx.fillStyle = color;
    ctx.fillRect(
      left,
      barTop,
      right - left + 1,
      Math.max(1, Math.round(2 * scale)),
    );
    ctx.fillRect(left - 1, barTop, 4, capHeight);
    ctx.fillRect(right - 2, barTop, 4, capHeight);
    return;
  }

  if (kind === 'milestone' || kind === 'manualMilestone') {
    const at = barFinish(task) ?? barStart(task);
    if (!at) return;
    const color =
      kind === 'milestone' ? COLORS.milestone : COLORS.manualMilestone;
    const cx = dateToX(ceilToDay(at)) + 0.5;
    const cy = Math.round(rowTop + 13 * scale);
    // Trial diamond: 11x11 px at the row's default height (measured ink 986-996 x 137-147).
    const half = Math.max(3, 5.5 * scale);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - half);
    ctx.lineTo(cx + half, cy);
    ctx.lineTo(cx, cy + half);
    ctx.lineTo(cx - half, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = GANTT_COLORS.barText;
    ctx.font = HEADER_FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    // The trial's label inks 1-2px below the diamond's centre (measured y140-147 vs centre 142).
    ctx.fillText(barDateLabel(at), cx + half + 6, cy + 1.5);
    return;
  }

  if (!span) return;
  const left = dateToX(span.start);
  const right = Math.max(left, dateToX(span.finish));
  const barHeight = Math.max(5, Math.round(11 * scale));
  const color = kind === 'manual' ? COLORS.manual : COLORS.task;
  ctx.fillStyle = color;
  ctx.fillRect(left, barTop, right - left + 1, barHeight);
  if (kind === 'manual') {
    ctx.fillStyle = COLORS.manualEdge;
    ctx.fillRect(left, barTop, 2, barHeight);
    ctx.fillRect(right - 1, barTop, 2, barHeight);
  }
  // The engine stores `complete` as a 0..1 fraction (trial semantics), as does the progress fill.
  const complete = Math.max(0, Math.min(1, task.complete ?? 0));
  if (complete > 0) {
    ctx.fillStyle = kind === 'manual' ? COLORS.manualEdge : COLORS.taskProgress;
    ctx.fillRect(
      left,
      barTop,
      Math.max(1, Math.round((right - left + 1) * complete)),
      barHeight,
    );
  }
}
