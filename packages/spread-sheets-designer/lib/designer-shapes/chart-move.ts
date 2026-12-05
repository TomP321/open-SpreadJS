import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import {
  chartsNamespace,
  chartInternals,
  chartsOf,
  internals,
} from '../core-internals.ts';
import { qualifyChartRef, qualifySpaceRefs } from './chart-references.ts';

/** Re-creates the chart on the target sheet through the public `charts.add` API and carries
 *  its chartSpace payload over so type, series and styles survive the move (TASK 68). */
export function moveChartToSheet(
  d: Designer,
  chart: GC.Spread.Sheets.Charts.Chart,
  target: GC.Spread.Sheets.Worksheet,
): void {
  const enums = chartsNamespace(d.gc).ChartType;
  // The contract leaves the series getter untyped; the core returns series records.
  const seriesView: Record<string, unknown>[] = chart.series().get() ?? [];
  const firstType = Number(
    seriesView[0]?.chartType ?? chart.chartType?.() ?? enums.columnClustered,
  );
  const name = String(chart.name());
  const position = {
    x: Number(chart.x?.() ?? 0),
    y: Number(chart.y?.() ?? 0),
    width: Number(chart.width()),
    height: Number(chart.height()),
  };
  const source = chartSheetOf(chart);
  const formula = qualifyChartRef(
    String(chartInternals(chart)?.data?.()?.formula ?? ''),
    source,
  );
  const space = chartInternals(chart)?._space;
  source?.charts.remove(name);
  const created = chartInternals(
    chartsOf(target).add(
      name,
      firstType,
      position.x,
      position.y,
      position.width,
      position.height,
      formula || undefined,
    ),
  );
  if (space !== undefined && created) {
    const carried: Record<string, unknown> = JSON.parse(JSON.stringify(space));
    qualifySpaceRefs(carried, source);
    created._space = carried;
  }
  internals(target)._view?.()?.schedule?.();
}
export function chartSheetOf(
  chart: GC.Spread.Sheets.Charts.Chart | null,
): GC.Spread.Sheets.Worksheet | null {
  return chart ? (chartInternals(chart)?._sheet ?? null) : null;
}
