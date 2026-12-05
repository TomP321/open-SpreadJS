import type { Timescale } from '../appearance.ts';
import { GANTT_BASE_DAY_WIDTH } from './chart-constants.ts';
import { startOfDay, addDays } from './chart-dates.ts';

/** Pixels per day for a timescale zoom factor. */
export function dayWidthFor(timescale: Timescale): number {
  return GANTT_BASE_DAY_WIDTH * timescale.zoomFactor;
}

/**
 * Day <-> pixel geometry of the chart body, shared by the painter and the pointer hit-tests so
 * both agree exactly on where every day column and bar edge sits.
 */
export type GanttChartGeometry = {
  origin: Date;
  dayWidth: number;
  /** Date of day column `i` (0 = the origin day). */
  dayAt: (i: number) => Date;
  /** Whole-day index of a date (DST-proof, calendar based). */
  columnIndex: (date: Date) => number;
  /** Fractional canvas x of day column `i`'s boundary. */
  columnPos: (i: number) => number;
  /** Snapped canvas x of day column `i`'s boundary line (the trial `floor`-snaps it). */
  columnX: (i: number) => number;
  /** Snapped canvas x of a date's day-column line. */
  dateToX: (date: Date) => number;
  /** Fractional day-column index under a canvas x (pointer position to date). */
  xToColumn: (x: number) => number;
};

export function ganttChartGeometry(o: {
  x: number;
  scrollX: number;
  dayWidth: number;
  originDate: Date;
}): GanttChartGeometry {
  const origin = startOfDay(o.originDate);
  const originUtc = Date.UTC(
    origin.getFullYear(),
    origin.getMonth(),
    origin.getDate(),
  );
  const columnIndex = (date: Date): number => {
    const d = startOfDay(date);
    return Math.round(
      (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - originUtc) /
        86400000,
    );
  };
  const columnPos = (i: number): number => o.x - 1 - o.scrollX + i * o.dayWidth;
  const columnX = (i: number): number => Math.floor(columnPos(i));
  return {
    origin,
    dayWidth: o.dayWidth,
    dayAt: (i: number): Date => addDays(origin, i),
    columnIndex,
    columnPos,
    columnX,
    dateToX: (date: Date): number => columnX(columnIndex(date)),
    xToColumn: (px: number): number =>
      (px - (o.x - 1 - o.scrollX)) / o.dayWidth,
  };
}
