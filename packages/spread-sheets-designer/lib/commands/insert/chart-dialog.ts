import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import { chartsOf, extendView } from '../../core-internals.ts';
import {
  CHART_TYPE_TILES,
  comboSeriesRows,
} from '../../dialogs/ChartTypeDialogs.tsx';
import { activeSheet } from './selection.ts';
import { toA1, selectionRange, rangeToPixels } from './range.ts';
import { nextChartName, chartTypeValue } from './chart-helpers.ts';
import { applySeriesPlans } from './series-plans.ts';

/**
 * TASK 109: the Insert ▸ Charts dialog. Trial behaviour (re-measured 2026-11-24 black-box):
 * the plain 50x80 button opens an `Insert Chart` dialog (658x568) with the 13-category list,
 * the per-category tile row, caption and two live preview boxes; OK inserts `Chart N` 480x300
 * anchored one row below the selection top and 20 px right of the selection (the gallery
 * anchor) with the picked type, and leaves it selected. Implementation: a default
 * columnClustered chart is created the moment the dialog opens (that prefills the Combo
 * series editor with the REAL series the core builds from the selection); OK re-shapes it
 * through the public `chartType()`/`series()` API like the Change Chart Type dialog, Cancel
 * removes it.
 */
export function showInsertChartDialog(d: Designer): void {
  const sheet = activeSheet(d);
  const at = selectionRange(d);
  const bounds = rangeToPixels(sheet, at);
  const below = rangeToPixels(sheet, {
    row: at.row + 1,
    col: 0,
    rowCount: 1,
    colCount: 0,
  });
  const charts = chartsOf(sheet);
  const name = nextChartName(sheet);
  const clustered = chartTypeValue(d, 'columnClustered');
  /* TASK 144 (battery `insertChart`: shapes official=(missing) ours=[...]): the trial
   * inserts NOTHING while the dialog is open — the chart appears on OK only. The series
   * preview for the dialog's table is built from a throw-away chart space (add + remove
   * synchronously, so no snapshot between them ever sees the preview chart). */
  let series: {
    name: string;
    xValues?: string;
    yValues?: string;
    chartType: number;
    axisGroup: number;
  }[];
  try {
    const preview = charts.add(
      name,
      clustered,
      bounds.x + bounds.width + 20,
      below.y,
      480,
      300,
      toA1(at),
    );
    // The series getter is untyped in the contract; the core returns an array of series records.
    const seriesView: Record<string, unknown>[] = preview.series().get() ?? [];
    series = seriesView.map(
      (
        item,
      ): {
        name: string;
        xValues?: string;
        yValues?: string;
        chartType: number;
        axisGroup: number;
      } => ({
        name: String(item.name ?? ''),
        xValues: item.xValues ? String(item.xValues) : undefined,
        yValues: item.yValues ? String(item.yValues) : undefined,
        chartType: Number(item.chartType ?? clustered),
        axisGroup: Number(item.axisGroup ?? 0),
      }),
    );
    charts.remove(name);
  } catch (error) {
    // Core chart construction throws Error; read its message as before, without coercing the caught value.
    console.warn(
      '[Sheetsmith Designer] insert chart dialog skipped:',
      (error as Error).message,
    );
    return;
  }
  d.showDialog(
    'insertChartDialogTemplate',
    { category: 'Column', tile: 0, series },
    (data: Record<string, unknown>) => {
      const cat = String(data.category ?? 'Column');
      const selected = (CHART_TYPE_TILES[cat] ?? [])[Number(data.tile ?? 0)];
      if (!selected) return;
      let chart: ReturnType<typeof charts.add>;
      try {
        chart = charts.add(
          name,
          clustered,
          bounds.x + bounds.width + 20,
          below.y,
          480,
          300,
          toA1(at),
        );
        if (cat === 'Combo') {
          /* Trial (measured 2026-11-24 via the dialog itself): a Combo preset splits the
           * REAL series over the preset's two plot groups (first two in the first group),
           * the series table seeds from the preset and its edits win over it; OK applies
           * the effective plan. `comboSeriesRows` computes exactly the table's state. */
          const rows = comboSeriesRows(
            cat,
            Number(data.tile ?? 0),
            series,
            data,
            (n) => chartTypeValue(d, n),
          );
          applySeriesPlans(d, chart, rows);
          if (selected.plan)
            extendView<
              { _applyGalleryComboStyle(): void },
              GC.Spread.Sheets.Charts.Chart
            >(chart)._applyGalleryComboStyle();
        } else if (selected.custom) {
          // The dialog supplies per-series type names and numeric axis ids through the open draft.
          const types = (data.seriesType ?? {}) as Record<string, string>;
          const axes = (data.seriesAxis ?? {}) as Record<string, number>;
          applySeriesPlans(
            d,
            chart,
            series.map((row, index) => ({
              ...row,
              chartType:
                types[index] !== undefined
                  ? chartTypeValue(d, types[index])
                  : row.chartType,
              axisGroup:
                axes[index] !== undefined ? Number(axes[index]) : row.axisGroup,
            })),
          );
        } else if (selected.typeName !== undefined) {
          chart.chartType(chartTypeValue(d, selected.typeName));
        }
        charts.all().forEach((item) => item.isSelected(item === chart));
      } catch (error) {
        /* Gallery rule (TASK 75 r5): a type the data cannot feed inserts nothing, silently. */
        // Core chart construction throws Error; read its message as before, without coercing the caught value.
        console.warn(
          '[Sheetsmith Designer] insert chart dialog skipped:',
          (error as Error).message,
        );
        try {
          charts.remove(name);
        } catch {
          /* not added */
        }
        d.invalidate();
        return;
      }
      d.invalidate();
    },
  );
}
