import type { DesignerApi as Designer } from '../designer-api.ts';
import { pivotPanelTable, activePivot } from './active-pivot.ts';
import { pivotActiveFieldName } from './active-field.ts';
import { T } from '../dialogs/t.ts';
import { applyPivotGrouping } from './apply-grouping.ts';

/* TASK 93: the trial's Grouping dialog (measured 315x360, `.probe` notes):
 * date fields get Auto/Starting at/Ending at checkboxes + a multi-select
 * Seconds..Years list + Number of days; number fields get the same header
 * rows with a single By number input. Both map onto `pivotTable.group`. */
export function showPivotGrouping(d: Designer): void {
  const pivot = pivotPanelTable(d) ?? activePivot(d);
  if (!pivot) return;
  const field =
    pivotActiveFieldName(d) ||
    pivot.getFieldsByArea().find((f) => f.pivotArea === 1 || f.pivotArea === 2)
      ?.fieldName ||
    '';
  if (!field) return;
  const info = pivot.getField(field);
  let kind = '';
  if (info?.dataType === 2) kind = 'date';
  else if (info?.dataType === 0) kind = 'number';
  if (!kind) {
    d.showMessageBox(
      T(
        'groupingNotSupported',
        'Grouping is available for date and number fields.',
      ),
      T('grouping', 'Grouping'),
      1,
    );
    return;
  }
  const formatBound = (bound: unknown): string =>
    bound instanceof Date
      ? `${bound.getMonth() + 1}/${bound.getDate()}/${bound.getFullYear()}`
      : String(bound ?? '');
  // The trial pre-fills "By" with a rounded step of about 15 buckets.
  let by = '10';
  if (kind === 'number') {
    const start = Number(info?.start),
      end = Number(info?.end);
    if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
      const raw = (end - start) / 15,
        magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
      by = String(
        [magnitude, 2 * magnitude, 5 * magnitude, 10 * magnitude].find(
          (step) => raw <= step,
        ) ?? 10 * magnitude,
      );
    }
  }
  d.showDialog(
    'pivotGroupingDialogTemplate',
    {
      dialogTitle: T('grouping', 'Grouping'),
      kind,
      fieldName: field,
      startEnabled: true,
      endEnabled: true,
      start: formatBound(info?.start),
      end: formatBound(info?.end),
      bys: [false, false, false, false, true, true, true],
      by,
      interval: '1',
    },
    (data) => applyPivotGrouping(d, data),
  );
}
