import type { GCRoot, Worksheet } from '../core-internals.ts';
import type { Bounds } from '../data-engine.ts';

export interface SeriesFillOptions {
  seriesIn: string;
  type: string;
  unit: string;
  trend: boolean;
  step: string;
  stop: string;
}

function asDate(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'string' && value.trim()) {
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

/** Advance a date by `count * unit` (the trial's Day/Weekday/Month/Year units). */
function addDateUnit(start: Date, count: number, unit: string): Date {
  const next = new Date(start.getTime());
  switch (unit) {
    case 'weekday': {
      const step = Math.sign(count) || 1;
      let remaining = Math.abs(count);
      while (remaining > 0) {
        next.setDate(next.getDate() + step);
        const day = next.getDay();
        if (day !== 0 && day !== 6) remaining--;
      }
      return next;
    }
    case 'month':
      next.setMonth(next.getMonth() + count);
      return next;
    case 'year':
      next.setFullYear(next.getFullYear() + count);
      return next;
    default:
      next.setDate(next.getDate() + count);
      return next;
  }
}

/**
 * The Series dialog's fill. Linear/Growth/Date use the trial's step/stop
 * semantics (the next value is generated from the start cell of every column
 * /row of the selection; the fill stops before the first value past the Stop
 * Value); AutoFill and Trend go through the core's `fillAuto` (fillType auto
 * — the trial's TREND/copy behaviour).
 */
export function applySeriesFill(
  gc: unknown,
  sheet: Worksheet,
  scope: Bounds,
  options: SeriesFillOptions,
): void {
  const columns = options.seriesIn !== 'rows';
  const step = Number(options.step);
  const stepValue = Number.isFinite(step) ? step : 1;
  const stopText = String(options.stop ?? '').trim();
  const kind = options.trend ? 'auto' : String(options.type ?? 'linear');
  if (kind === 'autoFill' || kind === 'auto') {
    // The caller supplies Designer.gc, the paired core namespace, through the existing unknown parameter.
    const root = gc as GCRoot;
    const fill = root.Spread.Sheets.Fill;
    const start = columns
      ? {
          row: scope.row,
          col: scope.col,
          rowCount: 1,
          colCount: scope.colCount,
        }
      : {
          row: scope.row,
          col: scope.col,
          rowCount: scope.rowCount,
          colCount: 1,
        };
    sheet.fillAuto(
      new root.Spread.Sheets.Range(
        start.row,
        start.col,
        start.rowCount,
        start.colCount,
      ),
      new root.Spread.Sheets.Range(
        scope.row,
        scope.col,
        scope.rowCount,
        scope.colCount,
      ),
      {
        fillType: fill.FillType.auto,
        series: columns ? fill.FillSeries.column : fill.FillSeries.row,
        direction: columns ? fill.FillDirection.down : fill.FillDirection.right,
      },
    );
    return;
  }
  const lineCount = columns ? scope.colCount : scope.rowCount;
  const lineLength = columns ? scope.rowCount : scope.colCount;
  for (let line = 0; line < lineCount; line++) {
    const at = (position: number): [number, number] =>
      columns
        ? [scope.row + position, scope.col + line]
        : [scope.row + line, scope.col + position];
    const seed = sheet.getValue(...at(0));
    if (seed === null || seed === undefined) continue;
    if (kind === 'date') {
      let current = asDate(seed);
      const stop = stopText ? asDate(stopText) : null;
      if (!current) continue;
      for (let position = 1; position < lineLength; position++) {
        current = addDateUnit(current, stepValue, options.unit);
        if (stop && current.getTime() > stop.getTime()) break;
        sheet.setValue(...at(position), current);
      }
      continue;
    }
    let current = Number(seed);
    if (!Number.isFinite(current)) {
      for (let position = 1; position < lineLength; position++)
        sheet.setValue(...at(position), seed);
      continue;
    }
    const stop =
      stopText && Number.isFinite(Number(stopText)) ? Number(stopText) : null;
    for (let position = 1; position < lineLength; position++) {
      current = kind === 'growth' ? current * stepValue : current + stepValue;
      if (stop !== null && (stepValue >= 0 ? current > stop : current < stop))
        break;
      sheet.setValue(...at(position), current);
    }
  }
}
