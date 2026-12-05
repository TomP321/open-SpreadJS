import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from './types.ts';

export interface ChartLike {
  chartType(value?: number): number | unknown;
  _space: JsonRecord;
  _sheet?: Worksheet;
  _changed(): void;
  _markSeriesManual(): void;
  _markSeriesOp(kind: 'add' | 'add-new-group' | 'set' | 'remove'): void;
  /** Set once `ignoreHidden()` was called (mirrors the trial's series getter). */
  _ignoreHidden?: boolean;
  _seriesView(group: JsonRecord, ser: JsonRecord): JsonRecord;
  _buildSeries(
    chartType: number,
    refs: { name: string; category: string; value: string }[],
    startIdx: number,
    withStyle?: boolean,
  ): JsonRecord[];
}

export function groupsOf(chart: ChartLike): JsonRecord[] {
  return chart._space.chart.plotArea.chartGroups;
}

export function flattenSeries(
  chart: ChartLike,
): { group: JsonRecord; ser: JsonRecord }[] {
  const out: { group: JsonRecord; ser: JsonRecord }[] = [];
  const region: JsonRecord | undefined =
    chart._space.chart.plotArea.plotAreaRegion;
  if (region?.series) {
    const series: JsonRecord[] = region.series;
    return series.map((ser) => ({ group: region, ser }));
  }
  for (const group of groupsOf(chart))
    for (const ser of group.ser ?? []) out.push({ group, ser });
  return out;
}

export function axisGroupOf(chart: ChartLike, group: JsonRecord): number {
  const axes: JsonRecord[] = chart._space.chart.plotArea.axes ?? [];
  const axId = (group.axId ?? [])[0];
  const axis = axes.find((a) => a.axId === axId);
  return Number(axis?.AxisGroup ?? 0);
}
