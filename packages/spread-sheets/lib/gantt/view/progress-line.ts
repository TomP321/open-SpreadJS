import type { IProgressLine } from '../appearance.ts';
import type { GanttChartDrawOptions } from './chart-options.ts';
import type { GanttChartGeometry } from './chart-geometry.ts';
import { startOfDay, taskBarSpan } from './chart-dates.ts';
import { GANTT_TIER_FONT } from './chart-constants.ts';
import { formatTierDate } from './tiers.ts';
import { drawProgressPoint } from './progress-point.ts';

/**
 * Paints the configured progress line: a vertical reference-date line through the task-row band,
 * one progress point per visible leaf task (at the x the task's `complete` fraction implies along
 * its bar — where the progress fill ends), the points joined per `pathType` (orthogonal segments
 * run horizontally from the reference line, diagonal ones straight point-to-point;
 * `returnToReferenceDate` pulls every point back to the line), and the optional date label at the
 * line's top. The semantics follow the public `IProgressLine` property documentation; the trial's
 * exact look cannot be compared until it renders one (its `progressLine` is undefined by default).
 */
export function drawProgressLine(
  ctx: CanvasRenderingContext2D,
  options: GanttChartDrawOptions,
  geometry: GanttChartGeometry,
  bodyTop: number,
  rowsEnd: number,
  reference: Date,
  line: IProgressLine,
): void {
  const { x, width } = options;
  const dayBegin = startOfDay(reference);
  const lineX =
    geometry.columnPos(geometry.columnIndex(reference)) +
    ((reference.getTime() - dayBegin.getTime()) / 86400000) * geometry.dayWidth;
  if (lineX < x - 1 || lineX > x + width + 1) return;
  const color = line.lineStyle.lineColor;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  if (line.lineStyle.lineType === 4) ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(lineX, bodyTop);
  ctx.lineTo(lineX, rowsEnd);
  ctx.stroke();
  ctx.setLineDash([]);

  // Progress points: the tasks that report progress, in row order.
  const points: { x: number; y: number }[] = [];
  for (const { task, row } of options.tasks) {
    if (task.isSummary) continue;
    const span = taskBarSpan(task);
    if (!span) continue;
    const complete = Math.max(0, Math.min(1, task.complete ?? 0));
    if (complete <= 0) continue;
    const left = geometry.dateToX(span.start);
    const right = Math.max(left, geometry.dateToX(span.finish));
    const py =
      options.rowsTop +
      row * options.rowHeight -
      (options.scrollY ?? 0) +
      options.rowHeight / 2;
    if (py < bodyTop || py > rowsEnd) continue;
    points.push({ x: left + (right - left + 1) * complete, y: py });
  }

  // Connecting path between the reference line and the progress points.
  if (points.length) {
    ctx.beginPath();
    if (line.pathType?.returnToReferenceDate) {
      for (const p of points) {
        ctx.moveTo(lineX, p.y);
        ctx.lineTo(p.x, p.y);
      }
    } else {
      let fromX = lineX;
      let fromY = points[0].y;
      for (const p of points) {
        ctx.moveTo(fromX, fromY);
        if (line.pathType?.pointConnectionType === 'diagonal') {
          ctx.lineTo(p.x, p.y);
        } else {
          ctx.lineTo(p.x, fromY);
          ctx.lineTo(p.x, p.y);
        }
        fromX = p.x;
        fromY = p.y;
      }
    }
    ctx.stroke();
    const pointColor = line.pointStyle?.color || color;
    for (const p of points)
      drawProgressPoint(
        ctx,
        p.x,
        p.y,
        line.pointStyle?.shape,
        pointColor,
        options.rowHeight,
      );
  }

  if (line.dateLabelStyle?.display) {
    const text = formatTierDate(
      reference,
      line.dateLabelStyle.format || 'yyyy/MM/dd HH:mm',
      {
        projectStart: options.projectStart,
        projectFinish: options.projectFinish,
      },
    );
    ctx.font = line.dateLabelStyle.font || GANTT_TIER_FONT;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, lineX + 3, bodyTop + 8);
  }
  ctx.restore();
}
