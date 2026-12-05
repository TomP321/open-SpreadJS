import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import {
  effectiveDataRange,
  boundsFromSelection,
} from './data-dialog-selection.ts';

export function subtotalDataFromSelection(designer: Designer): DialogData {
  const sheet = designer.getWorkbook().getActiveSheet();
  const region = effectiveDataRange(sheet, boundsFromSelection(designer));
  return {
    kind: 'subtotal',
    region,
    groupColumn: 0,
    fn: 'Sum',
    replace: true,
    pageBreak: false,
    summaryBelow: true,
    // TASK 108 (trial probe, DOM `input.checked` read): the dialog opens with the LAST column
    // of the range checked only (with A1:F5 -> "Total"; with A1:E5 -> "Q4").
    checked: Array.from(
      { length: region.colCount },
      (_unused, index) => index === region.colCount - 1,
    ),
  };
}
