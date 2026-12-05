import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import type { SelectDataDraft } from '../dialogs/SelectDataDialogs.tsx';
import { recordView } from '../core-internals.ts';
import {
  selectDataDraft,
  applySelectData,
} from '../dialogs/SelectDataDialogs.tsx';

export function showSelectDataDialog(
  d: Designer,
  chart: GC.Spread.Sheets.Charts.Chart,
): void {
  /* TASK 109 (trial Select Data Source): the range editor is prefilled with the chart's own
   * data range in the `=Sheet!$A$1:$F$5` form. Ours used to read an internal `data().formula`
   * that is empty for gallery/move-created charts, so the dialog opened BLANK and OK wiped
   * the series. The public `dataRange()` is the reliable source. */
  if (!chart) return;
  // The dialog mutates this typed draft in place through its string-keyed binding API.
  const data = recordView(selectDataDraft(d, String(chart.name())));
  d.showDialog(
    'selectDataDialogTemplate',
    data,
    (result) => {
      // The Select Data dialog submits the same typed draft through the generic binding.
      applySelectData(d, result as SelectDataDraft & Record<string, unknown>);
    },
    () => undefined,
  );
}
