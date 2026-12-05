import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';

/**
 * Re-shapes an existing chart into the given per-series plan (TASK 65 item 3):
 * series 0 stays in the first plot group (`chart.chartType`), the rest are
 * re-added through the public `series()` API with their `chartType`/`axisGroup`.
 */
export function applySeriesPlans(
  d: Designer,
  chart: GC.Spread.Sheets.Charts.Chart,
  plans: {
    name: string;
    xValues?: string;
    yValues?: string;
    chartType: number;
    axisGroup: number;
  }[],
): boolean {
  if (!chart || !plans.length) return false;
  const first = plans[0];
  chart.chartType(first.chartType);
  const series = chart.series();
  // The contract getter is untyped; only the length of the returned series array is needed.
  const built: unknown[] = series.get() ?? [];
  // Rebuild the whole list so the first row's Secondary Axis checkbox also applies.
  for (let index = built.length - 1; index >= 0; index--) series.remove(index);
  series.add(
    plans.map((plan) => ({
      name: plan.name,
      xValues: plan.xValues,
      yValues: plan.yValues,
      chartType: plan.chartType,
      axisGroup: plan.axisGroup,
    })),
  );
  d.invalidate();
  return true;
}
