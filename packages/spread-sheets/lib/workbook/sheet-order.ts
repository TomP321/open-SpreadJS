import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function moveSheetPosition(
  this: Workbook,
  name: string,
  target: number,
): boolean {
  const state = workbookState(this);
  const index = this.sheets.findIndex(
    (sheet) => sheet.name().toLowerCase() === String(name).toLowerCase(),
  );
  if (
    index < 0 ||
    !Number.isInteger(target) ||
    target < 0 ||
    target >= this.sheets.length
  )
    return false;
  if (index === target) return false;
  const active = this.sheets[state.active];
  const [sheet] = this.sheets.splice(index, 1);
  this.sheets.splice(target, 0, sheet);
  state.active = active
    ? Math.max(0, this.sheets.indexOf(active))
    : state.active;
  state.start = Math.min(state.start, Math.max(0, this.sheets.length - 1));
  this.invalidateLayout();
  return true;
}

export function moveWorksheetIndex(
  this: Workbook,
  name: string,
  index: number,
): boolean {
  const state = workbookState(this);
  const current = this.getSheetIndex(name);
  // (TASK 115: getSheetIndex returns null when not found; null >= 0 would be true,
  // so the guard checks the value explicitly.)
  if (
    current === null ||
    current === undefined ||
    current < 0 ||
    index < 0 ||
    index >= this.sheets.length
  )
    return false;
  const active = this.getActiveSheet();
  const [sheet] = this.sheets.splice(current, 1);
  this.sheets.splice(index, 0, sheet);
  state.active = this.sheets.indexOf(active);
  this.invalidateLayout();
  return true;
}
