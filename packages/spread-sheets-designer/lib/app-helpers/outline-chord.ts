import type { DesignerApi as Designer } from '../designer-api.ts';
import { commandModifier } from './platform.ts';

/**
 * TASK 158 (trial probe `.probe/t158/p8.json`, both sides): Shift+Alt+Right groups the
 * selected FULL rows (or columns), Shift+Alt+Left ungroups them — the trial answers the
 * same way no matter where the focus sits (grid included), so the chord runs in the
 * CAPTURE phase before the core grid can treat the arrows as selection moves. A plain
 * cell selection stays untouched (the trial's Group button and chord are inert there —
 * `.probe/t158/probe-official5.mjs` `group_cellsel`).
 */
export function designerOutlineChord(
  designer: Designer,
  event: KeyboardEvent,
): boolean {
  // Keyboard events originate in the DOM; EventTarget does not declare element methods.
  const target = event.target as HTMLElement | null;
  if (
    target?.closest?.(
      '.gc-designer-dialog, .gc-designer-modal, .gc-designer-modeless, .gc-designer-sheet-dialog, .gc-designer-message-box, .gc-command-palette',
    )
  )
    return false;
  if (
    designer.saveFileDialog &&
    target?.closest?.('[role="dialog"], [role="listbox"]')
  )
    return false;
  if (!event.shiftKey || !event.altKey || commandModifier(event)) return false;
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return false;
  // The chord also supports partial workbook facades with an optional active-sheet getter.
  const workbook = designer.getWorkbook() as
    { getActiveSheet?: () => WorksheetLike } | undefined;
  const sheet = workbook?.getActiveSheet?.();
  if (!sheet) return false;
  event.preventDefault();
  event.stopPropagation();
  const group = event.key === 'ArrowRight';
  for (const selection of sheet.getSelections?.() ?? []) {
    if (selection.col === -1 && selection.rowCount > 0) {
      const outline = sheet.rowOutlines;
      if (group) outline.group(selection.row, selection.rowCount);
      else outline.ungroupRange(selection.row, selection.rowCount);
    } else if (selection.row === -1 && selection.colCount > 0) {
      const outline = sheet.columnOutlines;
      if (group) outline.group(selection.col, selection.colCount);
      else outline.ungroupRange(selection.col, selection.colCount);
    }
  }
  designer.invalidate?.();
  return true;
}

interface WorksheetLike {
  rowOutlines: {
    group(index: number, count: number): void;
    ungroupRange(index: number, count: number): void;
  };
  columnOutlines: {
    group(index: number, count: number): void;
    ungroupRange(index: number, count: number): void;
  };
  getSelections?(): {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  }[];
}
