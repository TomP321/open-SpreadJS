import {
  GANTT_DEFAULT_ROW_HEIGHT,
  GANTT_HEADER_HEIGHT,
} from './chart-constants.ts';
import { dayWidthFor, ganttChartGeometry } from './chart-geometry.ts';
import type { GanttChartDrawOptions } from './chart-options.ts';
import { drawChartTaskRows } from './chart-task-rows.ts';
import { drawProgressLine } from './progress-line.ts';
import { drawChartBackground } from './chart-background.ts';
import { drawChartGridlines } from './chart-gridlines.ts';
import { drawChartHeader } from './chart-header.ts';

/**
 * Canvas drawing of the Gantt *chart* part (the area right of the splitter): timescale header,
 * non-working time shading, gridlines and taskbars. All shapes are drawn with our own code —
 * every position/colour below comes from black-box observation of the trial rendering.
 */

export {
  GANTT_BASE_DAY_WIDTH,
  GANTT_TIER_HEIGHT,
  GANTT_HEADER_HEIGHT,
  GANTT_DEFAULT_ROW_HEIGHT,
  GANTT_COLORS,
  GANTT_TIER_FONT,
} from './chart-constants.ts';
export {
  weekLabel,
  barDateLabel,
  ceilToDayForArrows,
  taskBarSpan,
  projectDateRange,
} from './chart-dates.ts';
export type { GanttChartTask, GanttChartDrawOptions } from './chart-options.ts';
export {
  dayWidthFor,
  ganttChartGeometry,
  type GanttChartGeometry,
} from './chart-geometry.ts';
export { ganttBarKind, type GanttBarKind } from './taskbar-kind.ts';
export { drawTaskbar } from './taskbar-paint.ts';

/**
 * Draws the whole chart part inside the given rectangle: white body, weekend shading, dashed
 * project start/finish lines, solid today line, taskbars with their progress and right texts,
 * and the two-tier timescale header (week labels + weekday letters with day ticks).
 *
 * Trial pixel model (measured natively from the trial rendering): day boundary lines sit at
 * `floor(splitter - scrollX + i * dayWidth)` — the position base is the splitter line itself,
 * one pixel left of the clipped chart rectangle; weekend fills span `[floor(start) + 1,
 * round(end) - 1]`, which leaves the white pixel the trial shows between adjacent columns.
 */
export function drawGanttChart(options: GanttChartDrawOptions): void {
  const { ctx, x, y, width, height, timescale, tasks, rowHeight } = options;
  const dayWidth =
    dayWidthFor(timescale) * (rowHeight / GANTT_DEFAULT_ROW_HEIGHT);
  const scrollX = options.scrollX ?? 0;
  const scrollY = options.scrollY ?? 0;
  const geometry = ganttChartGeometry({
    x,
    scrollX,
    dayWidth,
    originDate: options.originDate,
  });
  const { dateToX } = geometry;

  const headerHeight = options.headerHeight ?? GANTT_HEADER_HEIGHT;
  const bodyTop = y + headerHeight;
  const bodyBottom = y + height;
  // The trial fills the body white down to the viewport bottom but paints the weekend strips and
  // every vertical body line only through the task-row band (ending just above its bottom border).
  const rowsEnd = Math.min(
    bodyBottom,
    options.rowsTop + options.rowCount * rowHeight - scrollY,
  );

  const firstColumn = Math.max(0, Math.floor((scrollX - 1) / dayWidth));
  const lastColumn = firstColumn + Math.ceil(width / dayWidth) + 1;

  ctx.save();
  ctx.beginPath();
  // +2: the trial's body paint reaches the canvas edge even when the layout viewWidth stops one
  // pixel short (the shared renderer leaves the plain-sheet border pixel uncovered otherwise).
  ctx.rect(x, y, width + 2, height + 2);
  ctx.clip();

  drawChartBackground(
    ctx,
    x,
    width,
    timescale,
    geometry,
    bodyTop,
    bodyBottom,
    rowsEnd,
    firstColumn,
    lastColumn,
  );
  drawChartGridlines(
    ctx,
    options,
    x,
    width,
    rowHeight,
    scrollY,
    bodyTop,
    bodyBottom,
    rowsEnd,
    dateToX,
  );

  // --- progress line (only when the sheet configures one with `display`) ------
  if (
    options.progressLine?.display &&
    options.progressLine.lineStyle?.lineColor &&
    options.progressLine.lineStyle.lineType !== 0
  ) {
    const reference =
      options.progressLine.referenceDate === 'statusDate' && options.statusDate
        ? options.statusDate
        : options.currentDate;
    if (reference)
      drawProgressLine(
        ctx,
        options,
        geometry,
        bodyTop,
        rowsEnd,
        reference,
        options.progressLine,
      );
  }

  drawChartTaskRows(
    ctx,
    options,
    tasks,
    x,
    width,
    rowHeight,
    scrollY,
    bodyTop,
    bodyBottom,
    rowsEnd,
    dateToX,
  );

  drawChartHeader(
    ctx,
    options,
    timescale,
    x,
    y,
    width,
    headerHeight,
    scrollX,
    geometry,
    firstColumn,
    lastColumn,
    dayWidth,
  );

  ctx.restore();
}
