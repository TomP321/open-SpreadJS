import type { DesignerApi as Designer } from '../designer-api.ts';
import { rangeText } from '../dialogs/CellStatesDialogs.tsx';
import { CELL_STATE_TEMPLATE } from './templates.ts';
import { openFormatCellsFor } from './format-picker.ts';
import { selectionBounds, activeSheet } from '../commands/base.ts';

/** Keeps the Create dialog open with its current editor values (Format... round-trip). */
function keepCreateCellState(designer: Designer): void {
  const current = designer._cellStatesDraft?.creating;
  if (!current) return;
  const dialog = designer.dialog;
  const merged = { ...current.style, ...((dialog?.data.style ?? {}) as Record<string, unknown>) };
  const state = Number(dialog?.data.state ?? current.state);
  const range = String(dialog?.data.range ?? rangeText(current));
  designer.showDialog(CELL_STATE_TEMPLATE, { state, range, style: merged },
    (data) => { dialog?.success?.(data); },
    () => { dialog?.error?.(new Error('Cancelled')); });
}

/** Format... of the Create dialog: the full Format Cells dialog for the state style. */
export function editCellStateStyle(designer: Designer): void {
  const current = designer._cellStatesDraft?.creating;
  const dialog = designer.dialog;
  if (!current || !dialog || dialog.name !== CELL_STATE_TEMPLATE) return;
  const style = { ...current.style, ...((dialog.data.style ?? {}) as Record<string, unknown>) };
  openFormatCellsFor(designer, style, undefined, 'font', (result) => {
    const pending = designer._cellStatesDraft?.creating;
    if (!pending) return;
    if (result) pending.style = result;
    keepCreateCellState(designer);
  });
}

/** The range-picker button: takes the current grid selection into the dialog. */
export function pickCellStateRange(designer: Designer): void {
  const current = designer._cellStatesDraft?.creating;
  const dialog = designer.dialog;
  if (!current || !dialog || dialog.name !== CELL_STATE_TEMPLATE) return;
  const bounds = selectionBounds(activeSheet(designer));
  const row = { row: Math.max(0, bounds.row), col: Math.max(0, bounds.col), rowCount: Math.max(1, bounds.rowCount), colCount: Math.max(1, bounds.colCount) };
  Object.assign(current, row);
  dialog.data = { ...dialog.data, range: rangeText(row) };
  designer.invalidate();
}
