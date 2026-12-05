/**
 * Automatic value-axis scale ("nice numbers") matching the trial's default
 * behaviour: data 0..8 -> 0..10 majorUnit 2, data 0..10 -> 0..10 majorUnit 2.
 */
import { GeneralFormatter } from '../../formatter.ts';
export interface AxisScale {
  min: number;
  max: number;
  unit: number;
  ticks: number[];
}

function niceStep(rough: number): number {
  if (rough <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(rough));
  const frac = rough / pow;
  if (frac < 1.5) return pow;
  if (frac < 3) return 2 * pow;
  if (frac < 7) return 5 * pow;
  return 10 * pow;
}

function round(value: number, step: number): number {
  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 1);
  return Number(value.toFixed(decimals));
}

export function computeScale(
  dataMin: number,
  dataMax: number,
  forced?: {
    min?: number;
    max?: number;
    majorUnit?: number;
    exactMax?: boolean;
    exactTop?: boolean;
    targetIntervals?: number;
    padToIntervals?: number;
    scatterX?: boolean;
  },
): AxisScale {
  let min = Number.isFinite(dataMin) ? Math.min(0, dataMin) : 0;
  let max = 1;
  if (Number.isFinite(dataMax))
    max = min === 0 ? Math.max(dataMax, 1) : dataMax;
  if (max <= min) max = min + 1;
  const target = Number(forced?.targetIntervals ?? 5);
  let unit =
    forced?.majorUnit && forced.majorUnit > 0
      ? forced.majorUnit
      : niceStep((max - min) / target);
  // Scatter/bubble x-axes: data 1..3 -> 0..3.5, ticks 0..3 (third-of-range unit, half-unit pad).
  const scatterX = forced?.scatterX === true;
  if (scatterX && forced?.majorUnit === undefined)
    unit = niceStep((max - min) / 3);
  if (
    forced?.min !== undefined &&
    forced?.max !== undefined &&
    forced?.majorUnit === undefined
  ) {
    unit = niceStep((forced.max - forced.min) / target);
  }
  if (forced?.min !== undefined) min = forced.min;
  else min = Math.floor(min / unit) * unit;
  switch (true) {
    case forced?.max !== undefined:
      max = forced.max;
      break;
    case scatterX:
      max = Math.ceil(max / unit) * unit + unit / 2;
      break;
    case !!forced?.exactMax &&
      Math.abs(max / unit - Math.round(max / unit)) < 1e-9:
      max = Math.round(max / unit) * unit;
      break;
    case !!forced?.exactTop:
      // Stacked-area charts put the plot top exactly at the data maximum and
      // stop the tick list at the last gridline below it (trial-measured).
      break;
    default:
      max = Math.ceil((max + unit * 1e-4) / unit) * unit;
      // Horizontal bar charts pad the axis up to a whole block of gridlines (trial).
      if (forced?.padToIntervals !== undefined) {
        let guard = 0;
        while (
          Math.round((max - min) / unit) < forced.padToIntervals &&
          guard++ < 200
        )
          max += unit;
      }
  }
  if (max <= min) max = min + unit;
  const ticks: number[] = [];
  const rawCount =
    forced?.exactTop || scatterX
      ? Math.floor((max - min) / unit + 1e-9)
      : Math.round((max - min) / unit);
  const count = Math.min(200, rawCount);
  for (let i = 0; i <= count; i++) ticks.push(round(min + unit * i, unit));
  return { min: round(min, unit), max: round(max, unit), unit, ticks };
}

/** Format a tick value like the trial's `General` axis format. TASK 116: the text comes from
 * the core `GeneralFormatter`, so the axis labels follow the workbook culture (`1234,5` under
 * it-IT) exactly like the cells under the chart do. The tick value is rounded first — the trial
 * never paints the floating-point noise of a computed tick. */
const formatterCache = new Map<string, GeneralFormatter>();
function valueFormatter(format: string): GeneralFormatter {
  let formatter = formatterCache.get(format);
  if (!formatter) {
    formatter = new GeneralFormatter(format);
    formatterCache.set(format, formatter);
    // TASK 129: bounded — a long-lived chart session may format many distinct
    // number formats; the cache must not grow without bound.
    while (formatterCache.size > 256) {
      const oldest = formatterCache.keys().next();
      if (oldest.done) break;
      formatterCache.delete(oldest.value);
    }
  }
  return formatter;
}

export function formatAxisNumber(value: number): string {
  const rounded = Number.isInteger(value)
    ? value
    : Math.round(value * 10000) / 10000;
  return valueFormatter('General').format(rounded);
}

/** Format a data-label / axis value with the number format code of the axis or label.
 * TASK 116 (measured on the trial through `axes().primaryValue.numberFormat()` and the Designer's
 * chart dialogs): the code is a reference-compatible format code, so it runs through the same formatter the
 * cells use — separators follow the culture, `[$€-410]` tags, percent scaling and the
 * culture-shaped codes an Italian user types (`#.##0,00`) all behave like everywhere else. */
export function formatValue(value: number, format?: string): string {
  if (!format || format === 'General')
    return valueFormatter('General').format(
      Math.round(value * 100000) / 100000,
    );
  return valueFormatter(format).format(value);
}
