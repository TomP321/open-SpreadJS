import type { Worksheet } from '../worksheet.ts';
import type { CellChange } from './diff.ts';
import { clone } from '../primitives.ts';
import { queueCalc } from '../sheet-cells.ts';
import { VIEW } from './enums.ts';

/**
 * Writes one recorded cell state back onto the sheet. Raw store writes keep
 * every recorded field (value, formula, style, tag, hyperlink, validator) at
 * full fidelity; the calculation engine is informed through the normal
 * change queue and the sheet is repainted.
 */
export function restoreCell(
  sheet: Worksheet,
  change: CellChange,
  applyUndo: boolean,
): void {
  const area = sheet.areas.get(VIEW);
  if (!area) return;
  const data = applyUndo ? change.before : change.after;
  const record = data === undefined ? undefined : clone(data);
  area.cells.set(change.row, change.col, record);
  const formula = typeof record?.formula === 'string' ? record.formula : null;
  queueCalc(sheet, {
    kind: formula !== null ? 'formula' : 'value',
    row: change.row,
    col: change.col,
    formula,
    value: record?.value,
  });
  sheet._invalidate();
}
