import type { DesignerApi as Designer } from '../designer-api.ts';
import { dialogPivot } from './active-pivot.ts';
import { TemplateNames } from '../names-generated.ts';
import { T } from '../dialogs/t.ts';
import {
  sourceFieldNames,
  calcFieldEntries,
  pivotFieldNames,
  pivotItemNames,
} from './field-entries.ts';
import { pivotActiveFieldName } from './active-field.ts';
import { solveOrderEntries } from './solve-order.ts';

/** PivotTable Analyze ▸ Options ▸ PivotTable Options dropdown entry + Show Report Filter Pages. */
export function showReportFilterPages(d: Designer): void {
  const pivot = dialogPivot(d);
  if (!pivot) return;
  const filterFields = pivot.getFieldsByArea(
    d.gc.Spread.Pivot.PivotTableFieldType.filterField,
  );
  /* Trial (probe 3 vs probe 11): with a report-filter field the command opens its confirmation
   * dialog; a pivot without one changes nothing on either side and no dialog appears. */
  if (!filterFields.length) return;
  d.showDialog(
    TemplateNames.PivotShowReportFilterDialogTemplate ??
      'pivotShowReportFilterDialogTemplate',
    {
      dialogTitle: T('showReportFilterPages', 'Show Report Filter Pages'),
      filterFields: filterFields.map((field) => String(field.fieldName)),
    },
    () => {
      /* Trial (measured, probe 11): with the report filter at (All) the confirmed dialog leaves the
       * workbook untouched — producing one filtered copy per page item needs a page-filter selection
       * the public contract does not expose (recorded in docs/STATUS.md, TASK 77). */
    },
  );
}

/** Insert Calculated Field (trial title/defaults, probes 4/13/14). */
export function showCalculatedField(d: Designer): void {
  const pivot = dialogPivot(d);
  if (!pivot) return;
  d.showDialog(
    TemplateNames.CalculatedFieldsDialogTemplate ??
      'calculatedFieldsDialogTemplate',
    {
      dialogTitle: T('insertCalculatedField', 'Insert Calculated Field'),
      name: 'Field1',
      formula: '= 0',
      sourceFields: sourceFieldNames(pivot),
      calcFields: calcFieldEntries(pivot).map((field) => field.name),
    },
    () => undefined,
  );
}

/** Insert Calculated Item in "<active field>" (trial title/defaults, probes 4/14). */
export function showCalculatedItem(d: Designer): void {
  const pivot = dialogPivot(d);
  if (!pivot) return;
  const field = pivotActiveFieldName(d) || pivotFieldNames(pivot)[0] || '';
  d.showDialog(
    TemplateNames.CalculatedItemsDialogTemplate ??
      'calculatedItemsDialogTemplate',
    {
      dialogTitle: `Insert Calculated Item in "${field}"`,
      sourceName: field,
      name: 'Formula1',
      formula: '= 0',
      pivotFields: pivotFieldNames(pivot),
      items: pivotItemNames(pivot, field),
    },
    () => undefined,
  );
}

/** Calculated Item Solve Order (trial title/list/buttons/note, probe 9). */
export function showCalcItemSolveOrder(d: Designer): void {
  const pivot = dialogPivot(d);
  if (!pivot) return;
  d.showDialog(
    TemplateNames.CalculatedItemSolveOrderDialogTemplate ??
      'calculatedItemSolveOrderDialogTemplate',
    {
      dialogTitle: T('calculatedItemSolveOrder', 'Calculated Item Solve Order'),
      entries: solveOrderEntries(pivot),
    },
    () => undefined,
  );
}
