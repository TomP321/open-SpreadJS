import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import { selectDataDraft, applySelectData } from '../dialogs/SelectDataDialogs.tsx';

export function showSelectDataDialog(d: Designer, chart: GC.Spread.Sheets.Charts.Chart): void {
  /* TASK 109 (trial Select Data Source): the range editor is prefilled with the chart's own
   * data range in the `=Sheet!$A$1:$F$5` form. Ours used to read an internal `data().formula`
   * that is empty for gallery/move-created charts, so the dialog opened BLANK and OK wiped
   * the series. The public `dataRange()` is the reliable source. */
  if (!chart) return;
  const data = selectDataDraft(d, String(chart.name())) as unknown as Record<string, unknown>;
  d.showDialog('selectDataDialogTemplate', data, (result) => applySelectData(d, result as never), () => undefined);
}
