import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import type { ChartSeriesPlan } from '../dialogs/ChartTypeDialogs.tsx';
import { CHART_TYPE_CATEGORIES, CHART_TYPE_TILES } from '../dialogs/ChartTypeDialogs.tsx';
import { applySeriesPlans } from '../commands/insert.ts';

/**
 * Change Chart Type dialog (TASK 65 item 3). Category tiles change the whole
 * chart through the public `chart.chartType()` API; the Combo tiles and the
 * Custom Combination editor rebuild the plot groups through `chart.series()`
 * with a per-series `chartType`/`axisGroup`, like the trial's inserts.
 */
export function showChangeChartTypeDialog(d: Designer, chart: GC.Spread.Sheets.Charts.Chart): void {
  const cast = (value: unknown): Record<string, unknown> => value as Record<string, unknown>;
  const enums = cast(cast(cast(cast(d.gc).Spread).Sheets).Charts).ChartType as Record<string, number>;
  const typeNameOf = (value: number): string | undefined =>
    Object.entries(enums).find(([, member]) => Number(member) === value)?.[0];
  const seriesView = ((chart.series().get() ?? []) as unknown[]) as Record<string, unknown>[];
  const series = seriesView.map((item): ChartSeriesPlan => ({
    name: String(item.name ?? ''), xValues: item.xValues ? String(item.xValues) : undefined, yValues: item.yValues ? String(item.yValues) : undefined,
    chartType: Number(item.chartType ?? enums.columnClustered), axisGroup: Number(item.axisGroup ?? 0),
  }));
  const current = typeNameOf(Number(chart.chartType?.() ?? enums.columnClustered));
  const category = CHART_TYPE_CATEGORIES.find((name) => (CHART_TYPE_TILES[name] ?? []).some((tile) => tile.typeName === current)) ?? 'Column';
  const tile = Math.max(0, (CHART_TYPE_TILES[category] ?? []).findIndex((item) => item.typeName === current));
  d.showDialog('changeChartTypeDialogTemplate', { category, tile, series }, (data) => {
    if (!chart) return;
    const selected = (CHART_TYPE_TILES[String(data.category ?? 'Column')] ?? [])[Number(data.tile ?? 0)];
    if (!selected) return;
    if (selected.custom) {
      // The editor writes side maps (`seriesType.i`, `seriesAxis.i`) on top of the plans.
      const types = (data.seriesType ?? {}) as Record<string, string>;
      const axes = (data.seriesAxis ?? {}) as Record<string, number>;
      const plans = series.map((row, index) => ({
        ...row,
        chartType: types[index] !== undefined ? Number(enums[types[index]] ?? row.chartType) : row.chartType,
        axisGroup: axes[index] !== undefined ? Number(axes[index]) : row.axisGroup,
      }));
      applySeriesPlans(d, chart, plans);
    } else if (selected.plan) {
      applySeriesPlans(d, chart, [
        ...series.slice(0, 2).map((row) => ({ ...row, chartType: Number(enums[selected.plan!.first] ?? row.chartType), axisGroup: 0 })),
        ...series.slice(2).map((row) => ({ ...row, chartType: Number(enums[selected.plan!.second] ?? row.chartType), axisGroup: selected.plan!.axisGroup })),
      ]);
    } else if (selected.typeName !== undefined) {
      chart.chartType(Number(enums[selected.typeName]) as GC.Spread.Sheets.Charts.ChartType);
    }
    d.invalidate();
  }, () => undefined);
}
