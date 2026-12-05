import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import {
  effectiveDataRange,
  boundsFromSelection,
} from './data-dialog-selection.ts';

export function duplicateDataFromSelection(designer: Designer): DialogData {
  const sheet = designer.getWorkbook().getActiveSheet();
  const region = effectiveDataRange(sheet, boundsFromSelection(designer));
  return {
    kind: 'dups',
    region,
    hasHeaders: false,
    checked: Array.from({ length: region.colCount }, () => true),
  };
}

/* TASK 84 R1: the "bare execute de-duplicates immediately" helper from TASK 75 is gone —
 * a live re-probe of the trial showed every `removeDuplicates` execute opens the dialog. */
