import type { GanttChartDrawOptions, GanttChartTask } from './chart-options.ts';
import { drawDependencyArrows } from './arrows.ts';
import { drawTaskbar } from './taskbar-paint.ts';
import { GANTT_COLORS } from './chart-constants.ts';

export function drawChartTaskRows(
  ctx: CanvasRenderingContext2D,
  options: GanttChartDrawOptions,
  tasks: GanttChartTask[],
  x: number,
  width: number,
  rowHeight: number,
  scrollY: number,
  bodyTop: number,
  bodyBottom: number,
  rowsEnd: number,
  dateToX: (date: Date) => number,
): void {
  // --- dependency connectors (FS/SS/FF paint below the bars, SF above) -----
  const arrowOptions = {
    x,
    width,
    bodyTop,
    bodyBottom: rowsEnd,
    rowsTop: options.rowsTop,
    rowHeight,
    scrollY,
    dateToX,
  };
  if (options.arrows && options.arrows.length) {
    drawDependencyArrows(ctx, options.arrows, {
      ...arrowOptions,
      pass: 'under',
    });
  }

  // --- taskbars ---------------------------------------------------------------
  for (const { task, row } of tasks) {
    const top = options.rowsTop + row * rowHeight - scrollY;
    if (top + rowHeight < bodyTop || top > bodyBottom) continue;
    drawTaskbar(ctx, task, top, rowHeight, dateToX);
  }

  // SF connectors paint over the taskbars (trial-observed).
  if (options.arrows && options.arrows.length) {
    drawDependencyArrows(ctx, options.arrows, {
      ...arrowOptions,
      pass: 'over',
    });
  }

  // --- black border below the last row ---------------------------------------
  const rowsBottom = options.rowsTop + options.rowCount * rowHeight - scrollY;
  if (rowsBottom > bodyTop && rowsBottom <= bodyBottom) {
    ctx.strokeStyle = GANTT_COLORS.headerLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, Math.round(rowsBottom) + 0.5);
    ctx.lineTo(x + width, Math.round(rowsBottom) + 0.5);
    ctx.stroke();
  }
}
