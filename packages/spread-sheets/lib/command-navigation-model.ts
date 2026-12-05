import type { CommandOptions } from './commands.ts';
import type { Worksheet } from './worksheet.ts';
import type { Workbook } from './workbook.ts';
import { sheetAt } from './command-context.ts';

/** Active-cell navigation over the sheet grid (model-level fallback). */
export function navigateActive(
  sheet: Worksheet,
  rowStep: number,
  colStep: number,
  extend = false,
): boolean {
  const rows = sheet.getRowCount(),
    cols = sheet.getColumnCount();
  const selections = sheet.getSelections();
  const base = selections[0] ?? { row: 0, column: 0, rowCount: 1, colCount: 1 };
  let activeRow = sheet.getActiveRowIndex(),
    activeCol = sheet.getActiveColumnIndex();
  activeRow = Math.max(0, Math.min(rows - 1, activeRow + rowStep));
  activeCol = Math.max(0, Math.min(cols - 1, activeCol + colStep));
  if (!extend) {
    sheet.setSelection(activeRow, activeCol, 1, 1);
    return true;
  }
  const rowStart = Math.min(base.row, activeRow),
    rowEnd = Math.max(base.row + base.rowCount - 1, activeRow);
  const colStart = Math.min(base.col, activeCol),
    colEnd = Math.max(base.col + base.colCount - 1, activeCol);
  sheet.setSelection(
    rowStart,
    colStart,
    rowEnd - rowStart + 1,
    colEnd - colStart + 1,
  );
  return true;
}

export function step(
  context: unknown,
  options: CommandOptions,
  rowStep: number,
  colStep: number,
  extend: boolean,
): boolean {
  const sheet = sheetAt(context, options);
  if (!sheet) return false;
  return navigateActive(sheet, rowStep, colStep, extend);
}

export function page(
  context: unknown,
  options: CommandOptions,
  direction: number,
  extend: boolean,
): boolean {
  const sheet = sheetAt(context, options);
  if (!sheet) return false;
  const view = sheet._view();
  const span = Math.max(1, (view?.rows?.length ?? 16) - 2);
  return navigateActive(sheet, direction * span, 0, extend);
}

export function edge(
  context: unknown,
  options: CommandOptions,
  kind: string,
  extend: boolean,
): boolean {
  const sheet = sheetAt(context, options);
  if (!sheet) return false;
  const base = sheet.getSelections()[0] ?? {
    row: 0,
    column: 0,
    rowCount: 1,
    colCount: 1,
  };
  const activeRow = sheet.getActiveRowIndex(),
    activeCol = sheet.getActiveColumnIndex();
  let row = activeRow,
    col = activeCol;
  switch (kind) {
    case 'top':
    case 'edge-up':
      row = 0;
      break;
    case 'bottom':
      row = sheet.getRowCount() - 1;
      break;
    case 'home':
      col = 0;
      break;
    case 'end':
    case 'edge-right':
      col = sheet.getColumnCount() - 1;
      break;
    case 'first':
      row = 0;
      col = 0;
      break;
    case 'last':
      row = sheet.getRowCount() - 1;
      col = sheet.getColumnCount() - 1;
      break;
  }
  if (!extend) {
    sheet.setSelection(row, col, 1, 1);
    return true;
  }
  const rowStart = Math.min(base.row, row),
    rowEnd = Math.max(base.row + base.rowCount - 1, row);
  const colStart = Math.min(base.col, col),
    colEnd = Math.max(base.col + base.colCount - 1, col);
  sheet.setSelection(
    rowStart,
    colStart,
    rowEnd - rowStart + 1,
    colEnd - colStart + 1,
  );
  return true;
}

export function focusControl(
  workbook: Workbook,
  options: CommandOptions,
  direction: number,
): boolean {
  const sheet = sheetAt(workbook, options);
  // The optional interaction hook is a runtime/private renderer capability, not part of the exposed view type.
  const view = sheet?._view() as
    | { interaction?: { focusControl?: (direction: number) => boolean | void } }
    | undefined;
  const handled = view?.interaction?.focusControl?.(direction);
  if (handled) return true;
  return workbook._focusWorkbookControl(direction);
}
