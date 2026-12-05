import { VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import { Style } from './primitives.ts';

/**
 * TASK 139 (battery `g1.editCell_value` official `after.dBase`/`u1.vb`): the trial's `editCell`
 * command materialises an anonymous AutoFormatter style record on every cell it writes a TEXT
 * value into (numbers stay style-free) and its undo drops that record again. These internal
 * accessors capture/restore/assign the cell's explicit style slot for the command layer.
 */
export function getCellStyleRecord(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): Style | string | undefined {
  return sheet.area(area).cells.get(row, col)?.style;
}
export function setCellStyleRecord(
  sheet: Worksheet,
  row: number,
  col: number,
  style: Style | string | undefined,
  area = VIEW,
): void {
  const store =
    area === VIEW && sheet.viewAreaCache
      ? sheet.viewAreaCache.cells
      : sheet.area(area).cells;
  const cell = store.get(row, col);
  if (style === undefined) {
    if (cell && cell.style !== undefined) {
      delete cell.style;
      sheet.prune(row, col, area);
    }
    return;
  }
  if (cell) cell.style = style;
  else store.set(row, col, { style });
}
export function materializeEditStyle(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): void {
  const store =
    area === VIEW && sheet.viewAreaCache
      ? sheet.viewAreaCache.cells
      : sheet.area(area).cells;
  const cell = store.get(row, col);
  const current = cell?.style;
  if (
    current &&
    typeof current !== 'string' &&
    current.autoFormatter !== undefined
  )
    return; // already carries the slot
  if (current && typeof current !== 'string') {
    current.autoFormatter = {};
    return;
  }
  if (typeof current === 'string') return; // named-style reference: left untouched (not measured on the trial)
  const style = new Style();
  style.autoFormatter = {};
  if (cell) cell.style = style;
  else store.set(row, col, { style });
}
export function setStyleName(
  sheet: Worksheet,
  row: number,
  col: number,
  name: string,
  area = VIEW,
): void {
  if (row === -1) sheet.area(area).colStyles.set(col, name);
  else if (col === -1) sheet.area(area).rowStyles.set(row, name);
  else sheet.ensure(row, col, area).style = name;
  sheet._formatterEpoch++;
  sheet.changed(row, col, area, 'styleName', undefined, name);
}

export function _setStyleProperty(
  sheet: Worksheet,
  row: number,
  col: number,
  property: string,
  value: unknown,
  area = VIEW,
): void {
  // TASK 119: imported cells share one Style instance per source record — clone before the
  // in-place member write so a setCell-style edit on one cell never touches its twins.
  const read = sheet.getStyle(row, col, area);
  const style =
    read === undefined || read === null
      ? new Style()
      : typeof read === 'string'
        ? (read as unknown as Style) // named-style reference: like before, a member write on it throws
        : Object.assign(new Style(), read);
  const oldValue = sheet.getActualStyle(row, col, area)[property];
  style[property] = value;
  const data = sheet.area(area);
  if (row === -1 && col === -1) data.defaultStyle = style;
  else if (row === -1) data.colStyles.set(col, style);
  else if (col === -1) data.rowStyles.set(row, style);
  else sheet.ensure(row, col, area).style = style;
  sheet._formatterEpoch++;
  if (property !== 'formatter') {
    // TASK 134 battery 6 (`batt6.setFormatter`): the trial fires NO event for a
    // formatter-only write (`setFormatter`, bound-column formatters included).
    sheet.changed(row, col, area, property, oldValue, value);
  }
}
