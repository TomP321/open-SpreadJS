import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { chartsOf } from '../../core-internals.ts';

export const nextChartName = (sheet: Worksheet): string => {
  const charts = chartsOf(sheet);
  // Trial (TASK 75 r3 probe): the counter starts at 1 and skips only real `Chart N`
  // collisions — an existing API chart named `Chart1` does NOT push it to 2.
  let index = 1;
  while (charts.get(`Chart ${index}`)) index++;
  return `Chart ${index}`;
};

/** The numeric `Charts.ChartType` member of a public type name. */
export function chartTypeValue(d: Designer, typeName: string): number {
  const enumTable: Record<string, unknown> =
    d.gc?.Spread?.Sheets?.Charts?.ChartType ?? {};
  const chartType = Number(enumTable[typeName]);
  if (!Number.isFinite(chartType))
    throw new Error(`NotImplemented: chart type ${typeName}`);
  return chartType;
}
