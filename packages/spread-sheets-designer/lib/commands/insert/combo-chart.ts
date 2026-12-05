import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import type { SelectionRange } from '../../core-internals.ts';
import { chartsOf, extendView, recordView } from '../../core-internals.ts';
import { activeSheet } from './selection.ts';
import { toA1, selectionRange, rangeToPixels } from './range.ts';
import { COMBO_CHART_PLAN } from './chart-presets.ts';
import { nextChartName, chartTypeValue } from './chart-helpers.ts';

/**
 * Runs one combo chart-preview item (TASK 65 item 3). The trial's combo carries two
 * plot groups: the first two series in the preset's first group, the rest in the
 * second one, optionally on a secondary axis. Built through the public charts API
 * (`charts.add` + `series().remove/add` with a per-series `chartType`/`axisGroup`).
 */
export function insertComboChart(
  d: Designer,
  name: string,
  plan?: { first: string; second: string; axisGroup: number },
  at?: SelectionRange,
): boolean {
  const spec = plan ?? COMBO_CHART_PLAN[name];
  if (!spec) return false;
  const sheet = activeSheet(d);
  const first = chartTypeValue(d, spec.first);
  const second = chartTypeValue(d, spec.second);
  const range = at ?? selectionRange(d);
  const bounds = rangeToPixels(sheet, range);
  const below = rangeToPixels(sheet, {
    row: range.row + 1,
    col: 0,
    rowCount: 1,
    colCount: 0,
  });
  const charts = chartsOf(sheet);
  const chart = charts.add(
    nextChartName(sheet),
    first,
    bounds.x + bounds.width + 20,
    below.y,
    480,
    300,
    toA1(range),
  );
  const series = chart.series();
  // The contract getter is untyped; the core builds an array of series records here.
  const built: Record<string, unknown>[] = series.get() ?? [];
  /* TASK 144 (battery comboChart* keys): the trial always moves the TAIL of the series into
   * the second plot group — at most two stay in the first, and the second group always gets
   * one, so a two-series contract splits 1/1 (TASK 75 r5 measured 2/1 and 2/2 for bigger
   * ranges, which the same rule reproduces). */
  if (built.length >= 2) {
    const keep = Math.min(2, built.length - 1);
    const extras = built.slice(keep);
    for (let index = built.length - 1; index >= keep; index--)
      series.remove(index);
    for (const item of extras) {
      /* TASK 75 r5: the trial's preset series carry NO name/category reference at all when the
       * source grid has no headers — passing the empty strings here materialised `tx`/`cat`. */
      const name =
        item.name === undefined || item.name === ''
          ? undefined
          : String(item.name);
      const xValues =
        item.xValues === undefined || item.xValues === ''
          ? undefined
          : String(item.xValues);
      series.add({
        name,
        xValues,
        yValues: item.yValues === undefined ? undefined : String(item.yValues),
        chartType: second,
        axisGroup: spec.axisGroup,
      });
    }
  }
  /* The preset's own materialised series styles (fill + zero-width black line + the bar
   * series' dataObject extension) — measured in .probe/t75r5/p2.json, TASK 75 r5. */
  extendView<
    { _applyGalleryComboStyle(): void },
    GC.Spread.Sheets.Charts.Chart
  >(chart)._applyGalleryComboStyle();
  // The trial builds gallery charts internally, so the series-cache corruption its
  // public `series()` API leaves behind (mirrored by the core) never applies here:
  // `dataRange()` keeps answering the full range, like the official insert.
  recordView(chart)._rangeBroken = false;
  charts.all().forEach((item) => item.isSelected(item === chart));
  return true;
}
