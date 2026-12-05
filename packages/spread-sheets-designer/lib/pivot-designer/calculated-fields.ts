import type { DesignerApi as Designer } from '../designer-api.ts';
import { dialogPivot } from './active-pivot.ts';
import { calcFieldEntries } from './field-entries.ts';
import { messageText } from '../resolve.ts';

const sumSubtotal = (d: Designer) => d.gc.Pivot.SubtotalType.sum;

const valueArea = (d: Designer) =>
  d.gc.Spread.Pivot.PivotTableFieldType.valueField;

/** Trial: Add creates the calculated value field; returns the display name it materialised. */
export function applyCalcFieldAdd(
  d: Designer,
  name: string,
  formula: string,
): string | null {
  const pivot = dialogPivot(d);
  const field = String(name ?? '').trim();
  const formulaText = String(formula ?? '').trim();
  if (!pivot || !field || !formulaText) return null;
  if (
    calcFieldEntries(pivot).some(
      (item) => item.name === field || item.name === `Sum of ${field}`,
    )
  ) {
    d.showMessageBox(
      messageText(
        d,
        'calcDup',
        `Calculated item or field could not be created because another calculated item or field with the same name already exists: "{0}".`,
        [field],
      ),
      messageText(d, 'insertCalcField', 'Insert Calculated Field'),
      2,
    );
    return null;
  }
  d.getWorkbook().suspendPaint();
  try {
    pivot.addCalcField(field, formulaText);
    pivot.add(field, `Sum of ${field}`, valueArea(d), sumSubtotal(d));
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
  return `Sum of ${field}`;
}

/** Trial: Modify replaces the formula of an existing calculated field (remove + re-add). */
export function applyCalcFieldModify(
  d: Designer,
  name: string,
  formula: string,
): string | null {
  const pivot = dialogPivot(d);
  const field = String(name ?? '').trim();
  if (!pivot || !field) return null;
  const formulaText = String(formula ?? '').trim();
  d.getWorkbook().suspendPaint();
  try {
    pivot.removeCalcField(field);
    pivot.removeCalcField(`Sum of ${field}`);
    pivot.addCalcField(field, formulaText);
    pivot.add(field, `Sum of ${field}`, valueArea(d), sumSubtotal(d));
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
  return `Sum of ${field}`;
}

/** Trial: Delete drops the calculated field from the report and the cache. */
export function applyCalcFieldDelete(d: Designer, name: string): void {
  const pivot = dialogPivot(d);
  const field = String(name ?? '').trim();
  if (!pivot || !field) return;
  d.getWorkbook().suspendPaint();
  try {
    pivot.removeCalcField(field);
    pivot.removeCalcField(`Sum of ${field}`);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
}
