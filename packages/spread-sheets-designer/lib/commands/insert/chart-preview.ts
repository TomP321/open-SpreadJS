import type { DesignerApi as Designer } from '../../designer-api.ts';
import { chartsOf } from '../../core-internals.ts';
import { activeSheet } from './selection.ts';
import { toA1, selectionRange, rangeToPixels } from './range.ts';
import { CHART_PREVIEW_TYPE } from './chart-presets.ts';
import { nextChartName, chartTypeValue } from './chart-helpers.ts';

/** Runs one chart-preview gallery item: inserts the chart over the sheet like the trial. */
export function insertChartPreview(d: Designer, name: string): boolean {
  const typeName = CHART_PREVIEW_TYPE[name];
  if (!typeName) return false;
  const sheet = activeSheet(d);
  const chartType = chartTypeValue(d, typeName);
  const at = selectionRange(d);
  const bounds = rangeToPixels(sheet, at);
  // Trial anchor: the row below the selection's first row, 20 px right of the selection.
  const below = rangeToPixels(sheet, {
    row: at.row + 1,
    col: 0,
    rowCount: 1,
    colCount: 0,
  });
  const charts = chartsOf(sheet);
  let chart: ReturnType<typeof charts.add>;
  try {
    chart = charts.add(
      nextChartName(sheet),
      chartType,
      bounds.x + bounds.width + 20,
      below.y,
      480,
      300,
      toA1(at),
    );
  } catch (error) {
    /* Trial (TASK 75 r5 stock probe `.probe/t75r5/p4.json`): a gallery item whose data does not
     * fit the type inserts NOTHING and says NOTHING — no dialog, no toast, no exception.
     * (The core still throws the trial's stock-layout message on the public API path.) */
    // Core chart construction throws Error; preserve its message without coercing the caught value.
    console.warn(
      '[Sheetsmith Designer] chart gallery item skipped:',
      (error as Error).message,
    );
    return false;
  }
  charts.all().forEach((item) => item.isSelected(item === chart));
  return true;
}
