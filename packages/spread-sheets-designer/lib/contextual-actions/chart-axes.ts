import type { GC } from '@mescius/spread-sheets';

/** `axes` element patch helper: the trial's four axis toggles plus the titles. */
function patchChartAxes(chart: GC.Spread.Sheets.Charts.Chart, patch: Record<string, unknown>): void {
  const current = (chart.axes() as Record<string, unknown> | undefined) ?? {};
  chart.axes({ ...current, ...patch } as GC.Spread.Sheets.Charts.IAxes);
}

/**
 * The trial's axis menu ids map onto the contract's `IAxes` members: the
 * horizontal axis is the category axis, the vertical one is the value axis.
 */
export function axisKeyOf(name: string): 'primaryCategory' | 'primaryValue' | 'secondaryCategory' | 'secondaryValue' {
  const secondary = name.includes('Secondary');
  const horizontal = name.includes('Horizontal');
  if (secondary) return horizontal ? 'secondaryCategory' : 'secondaryValue';
  return horizontal ? 'primaryCategory' : 'primaryValue';
}

export function axisOf(chart: GC.Spread.Sheets.Charts.Chart, key: string): Record<string, unknown> {
  const axes = (chart.axes() as Record<string, unknown> | undefined) ?? {};
  return (axes[key] as Record<string, unknown> | undefined) ?? {};
}

export function patchChartAxis(chart: GC.Spread.Sheets.Charts.Chart, key: string, patch: Record<string, unknown>): void {
  patchChartAxes(chart, { [key]: { ...axisOf(chart, key), ...patch } });
}

/**
 * Caption the trial writes when an axis-title row turns a title on
 * (`.probe/t74/measure24-official.json`: every activated axis title reports the
 * literal text `"Axis Titles"`).
 */
export function axisTitleText(name: string): string { void name; return 'Axis Titles'; }

/**
 * Grid-line rows are named for the direction of the LINES they draw, not the
 * axis object they live on: horizontal lines belong to the value axis, vertical
 * ones to the category axis (measured: `gridLinesPrimaryMajorHorizontal`
 * toggles `primaryValue.majorGridLine`, `…MajorVertical` the category axis).
 */
export function gridAxisKeyOf(name: string): 'primaryCategory' | 'primaryValue' | 'secondaryCategory' | 'secondaryValue' {
  const secondary = name.includes('Secondary');
  const horizontal = name.includes('Horizontal');
  if (secondary) return horizontal ? 'secondaryValue' : 'secondaryCategory';
  return horizontal ? 'primaryValue' : 'primaryCategory';
}
