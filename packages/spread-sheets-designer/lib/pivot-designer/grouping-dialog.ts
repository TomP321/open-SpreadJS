import type { DesignerApi as Designer } from "../designer-api.ts";
import { pivotPanelTable, activePivot } from "./active-pivot.ts";
import { pivotActiveFieldName } from "./active-field.ts";
import { T } from "../dialogs/t.ts";
import { applyPivotGrouping } from "./apply-grouping.ts";

/* TASK 93: the trial's Grouping dialog (measured 315x360, `.probe` notes):
 * date fields get Auto/Starting at/Ending at checkboxes + a multi-select
 * Seconds..Years list + Number of days; number fields get the same header
 * rows with a single By number input. Both map onto `pivotTable.group`. */
export function showPivotGrouping(d: Designer): void {
  const pivot = pivotPanelTable(d) ?? activePivot(d);
  if (!pivot) return;
  const field = pivotActiveFieldName(d) || pivot.getFieldsByArea().find(f => f.pivotArea === 1 || f.pivotArea === 2)?.fieldName || '';
  if (!field) return;
  const info = pivot.getField(field);
  const kind = info?.dataType === 2 ? 'date' : info?.dataType === 0 ? 'number' : '';
  if (!kind) {
    d.showMessageBox(T('groupingNotSupported', 'Grouping is available for date and number fields.'), T('grouping', 'Grouping'), 1);
    return;
  }
  const fmt = (v: unknown): string => v instanceof Date ? `${v.getMonth() + 1}/${v.getDate()}/${v.getFullYear()}` : String(v ?? '');
  // The trial pre-fills "By" with a rounded step of about 15 buckets.
  let by = '10';
  if (kind === 'number') {
    const s = Number(info?.start), e = Number(info?.end);
    if (Number.isFinite(s) && Number.isFinite(e) && e > s) {
      const raw = (e - s) / 15, m = Math.pow(10, Math.floor(Math.log10(raw)));
      by = String([m, 2 * m, 5 * m, 10 * m].find(f => raw <= f) ?? 10 * m);
    }
  }
  d.showDialog('pivotGroupingDialogTemplate', {
    dialogTitle: T('grouping', 'Grouping'),
    kind,
    fieldName: field,
    startEnabled: true, endEnabled: true,
    start: fmt(info?.start), end: fmt(info?.end),
    bys: [false, false, false, false, true, true, true],
    by,
    interval: '1',
  }, (data) => applyPivotGrouping(d, data));
}
