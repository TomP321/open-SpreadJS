import { Events } from '../events.ts';
import { Worksheet } from '../worksheet.ts';
import { count } from '../sheet-common.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function insertWorksheet(
  this: Workbook,
  index?: number,
  sheet?: Worksheet,
): void {
  const state = workbookState(this);
  state.assertAlive();
  // TASK 134 (`batt4.crossSheet`, probe `p.crosssheet`): the trial accepts `addSheet()` with
  // no index and appends the new sheet at the end.
  if (index === undefined) index = this.sheets.length;
  if (!Number.isInteger(index) || index < 0 || index > this.sheets.length)
    throw new RangeError('Invalid sheet index');
  if (sheet?.getParent() && sheet.getParent() !== this)
    throw new Error('Worksheet already belongs to a workbook');
  // The trial keeps a monotonic per-workbook counter: generated names continue after deletions.
  state.nameCounter += 1;
  if (!sheet) {
    let suffix = state.nameCounter;
    while (this.getSheetFromName(`Sheet${suffix}`)) suffix++;
    state.nameCounter = suffix;
    sheet = new Worksheet(`Sheet${suffix}`);
  }
  if (this.getSheetFromName(sheet.name()))
    throw new Error('Worksheet name already exists');
  const active = this.sheets[state.active];
  this.sheets.splice(index, 0, sheet);
  sheet._attach(this);
  if (active) state.active = this.sheets.indexOf(active);
  else state.active = 0;
  this._emit(Events.SheetChanged, {
    sheetName: sheet.name(),
    sheetIndex: index,
    propertyName: 'insertSheet',
  });
  state._syncSheetSelection();
  this.invalidateLayout();
}

export function removeWorksheet(this: Workbook, index: number): void {
  const state = workbookState(this);
  state.assertAlive();
  if (index < 0 || index >= this.sheets.length) return;
  const sheet = this.sheets[index],
    oldActive = this.getActiveSheet();
  const info = {
    sheetName: sheet.name(),
    sheetIndex: index,
    propertyName: 'removeSheet',
    cancel: false,
  };
  this._emit(Events.SheetChanging, info);
  if (info.cancel) return;
  this.sheets.splice(index, 1);
  const wasAttached = sheet.getParent?.() === this;
  sheet._attach();
  if (wasAttached) state.calc?.sheetRemoved(sheet);
  state.active =
    oldActive === sheet
      ? Math.min(index, this.sheets.length - 1)
      : Math.max(0, this.sheets.indexOf(oldActive));
  state.start = Math.min(state.start, Math.max(0, this.sheets.length - 1));
  this._emit(Events.SheetChanged, {
    sheetName: sheet.name(),
    sheetIndex: index,
    propertyName: 'removeSheet',
  });
  state._syncSheetSelection();
  this.invalidateLayout();
}

export function resizeSheetCollection(this: Workbook, value: number): void {
  const state = workbookState(this);
  count(value);
  while (this.sheets.length > value) {
    const before = this.sheets.length;
    this.removeSheet(before - 1);
    if (this.sheets.length === before) break;
  }
  while (this.sheets.length < value) this.addSheet(this.sheets.length);
  if (!value) state.active = 0;
  state._syncSheetSelection();
}
