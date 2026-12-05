import type { DesignerApi as Designer } from '../designer-api.ts';
import { dialogPivot } from './active-pivot.ts';
import { messageText } from '../resolve.ts';
import { reapply } from './pivot-mutation.ts';

/** Trial: Add creates a calculated item in the field the dialog is bound to. */
export function applyCalcItemAdd(
  d: Designer,
  sourceName: string,
  name: string,
  formula: string,
): string | null {
  const pivot = dialogPivot(d);
  const source = String(sourceName ?? '').trim();
  const item = String(name ?? '').trim();
  const formulaText = String(formula ?? '').trim();
  if (!pivot || !source || !item || !formulaText) return null;
  if (
    pivot
      .getCalcItems(source)
      .some((entry) => String(entry.calcItemName) === item)
  ) {
    d.showMessageBox(
      messageText(
        d,
        'calcDup',
        `Calculated item or field could not be created because another calculated item or field with the same name already exists: "{0}".`,
        [item],
      ),
      messageText(d, 'insertCalcItem', 'Insert Calculated Item'),
      2,
    );
    return null;
  }
  d.getWorkbook().suspendPaint();
  try {
    pivot.addCalcItem(source, item, formulaText);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
  return item;
}

/** Trial: Delete drops one calculated item. */
export function applyCalcItemDelete(
  d: Designer,
  sourceName: string,
  name: string,
): void {
  const pivot = dialogPivot(d);
  if (!pivot) return;
  d.getWorkbook().suspendPaint();
  try {
    pivot.removeCalcItem(String(sourceName), String(name));
    reapply(pivot);
  } finally {
    d.getWorkbook().resumePaint();
  }
  d.invalidate();
}
