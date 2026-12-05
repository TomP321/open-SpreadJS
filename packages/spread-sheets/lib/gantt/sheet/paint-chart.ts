import { chartArrows } from './paint-arrows.ts';
import { paintGridExtension } from './paint-grid-extension.ts';
import { paintLinkPreview } from './paint-link-preview.ts';
import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import {
  drawGanttChart,
  projectDateRange,
  GANTT_BASE_DAY_WIDTH,
  ganttChartGeometry,
  type GanttChartTask,
} from '../view/chart.ts';
import { type GanttRenderer } from './types.ts';

export function runPaintChart(
  this: GanttSheet,
  renderer: GanttRenderer,
  ctx: CanvasRenderingContext2D,
): void {
  const state = ganttSheetState(this);
  if (!state.boundView) return; // trial: an unbound GanttSheet paints no chart (probe gantt-grid)
  const zoom = renderer.zoom;
  const headerWidth = renderer.headerWidth;
  const headerHeight = renderer.headerHeight;
  const rowHeight = this.defaults.rowHeight * zoom;
  const taskRows = state.projectValue.count;
  const visualRows = state._visualRowCount();
  const addNew = this.allowAddNew();
  const gridWidth =
    headerWidth +
    this._columnLayout().prefixSum(state.columnsValue.length) * zoom;
  // Trial: the 1px black splitter pixel IS the grid's last column edge (gridWidth - 1) and the
  // chart column positions are measured from that same line, with the clip starting one px right.
  const splitter = Math.round(Math.min(gridWidth, renderer.viewWidth)) - 1;
  const scrollY = renderer.scrollY * zoom;

  paintGridExtension.call(
    this,
    renderer,
    ctx,
    splitter,
    taskRows,
    rowHeight,
    scrollY,
    addNew,
    zoom,
    headerWidth,
    headerHeight,
  );

  // The chart paints the whole canvas width to its right edge (the trial covers the
  // plain-sheet border pixel the shared renderer leaves at viewWidth - 1).
  const chartX = splitter + 1;
  const chartWidth = renderer.viewWidth - chartX;
  if (chartWidth <= 2) return;
  const chartHeight = renderer.viewHeight;
  if (chartHeight <= headerHeight) return;

  const tasks: GanttChartTask[] = [];
  for (let row = 0; row < taskRows; row++) {
    const task = state.projectValue.getTaskByRow(row);
    if (task) tasks.push({ task, row });
  }
  const arrows = chartArrows(state.projectValue, tasks);
  const range = projectDateRange(tasks.map((item) => item.task));
  const timescale = state.projectValue.timescale;
  // Trial view window: the left edge starts at the Sunday of the earlier of the project's first
  // week and the week containing `timescale.currentDate`, advanced by that date's time-of-day
  // (measured: a 08:00 status edge sits 1/3 of a day column into the Sunday column). The scroll
  // then slides right until the current week reaches that edge, but never so far that a fully
  // visible project would be pushed off screen.
  const dayMs = 86400000;
  const dayBegin = (d: Date): Date =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const sundayOf = (d: Date): Date =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay());
  const now = timescale.currentDate;
  const nowDay = dayBegin(now);
  const todaySunday = sundayOf(now);
  const firstBarDay = range.start ? dayBegin(range.start) : nowDay;
  const origin =
    todaySunday < sundayOf(firstBarDay) ? todaySunday : sundayOf(firstBarDay);
  const dayWidth = GANTT_BASE_DAY_WIDTH * timescale.zoomFactor * zoom;
  const originUtc = Date.UTC(
    origin.getFullYear(),
    origin.getMonth(),
    origin.getDate(),
  );
  const daysTo = (d: Date): number =>
    Math.round(
      (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - originUtc) /
        dayMs,
    );
  const frac = (now.getTime() - nowDay.getTime()) / dayMs;
  let scrollX = (daysTo(todaySunday) + frac) * dayWidth;
  const contentWidth =
    (range.finish
      ? daysTo(
          new Date(
            range.finish.getFullYear(),
            range.finish.getMonth(),
            range.finish.getDate(),
          ),
        )
      : 0) * dayWidth;
  const maxScroll = Math.max(0, contentWidth - (chartWidth - dayWidth));
  if (scrollX > maxScroll) scrollX = maxScroll;
  if (scrollX < 0) scrollX = 0;
  // Cache the drawn geometry so pointer hit-tests agree with the painting pixel for pixel.
  this._chartLayout = {
    geometry: ganttChartGeometry({
      x: chartX,
      scrollX,
      dayWidth,
      originDate: origin,
    }),
    rowsTop: headerHeight,
    rowHeight,
    scrollY,
  };
  drawGanttChart({
    ctx,
    x: chartX,
    y: 0,
    width: chartWidth,
    height: chartHeight,
    headerHeight,
    timescale,
    originDate: origin,
    scrollX,
    tasks,
    rowsTop: headerHeight,
    rowHeight,
    rowCount: visualRows,
    currentDate: now,
    gridlines: this.gridlines,
    projectStart: range.start,
    projectFinish: range.finish,
    arrows,
    progressLine: this.progressLine,
    statusDate: state.projectValue.statusDate,
  });

  paintLinkPreview.call(this, ctx, tasks, headerHeight, rowHeight, scrollY);
}
