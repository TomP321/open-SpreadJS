import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeRanges, activeSheet, topCell } from '../commands/actions.ts';
import { cellTypesNamespace, internals } from '../core-internals.ts';
import { messageText } from '../resolve.ts';
import { GALLERY_CELL_TYPE_DIALOGS, GALLERY_FORMAT_EDITOR_TYPES, GALLERY_CELL_TYPE_CLASS } from './cell-type-catalog.ts';

/* TASK 75 (trial sweep): Clear Cell Type / Clear Cell Dropdowns write the cleared
 * defaults onto every cell of the selection (`cellType: null` / `cellButtons: []`). */
export function clearSelectionCellType(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet))
    for (let row = range.row; row < range.row + Math.max(1, range.rowCount); row++)
      for (let col = range.col; col < range.col + Math.max(1, range.colCount); col++)
        internals(sheet)._setStyleProperty(row, col, 'cellType', null);
  d.invalidate();
}
/** Ribbon path of the Cell Types gallery (TASK 135): opens the type's setting dialog like
 *  the official; OK applies the editor's result, Cancel/Escape leaves the sheet untouched. */
export function applySelectionCellType(d: Designer, commandName: string): void {
  if (GALLERY_FORMAT_EDITOR_TYPES.has(commandName)) {
    d.showFormatCells();
    return;
  }
  const dialog = GALLERY_CELL_TYPE_DIALOGS[commandName];
  const cellTypes = cellTypesNamespace(d.gc);
  const className = GALLERY_CELL_TYPE_CLASS[commandName];
  const Ctor = className ? cellTypes[className] : undefined;
  if (!dialog || typeof Ctor !== 'function') {
    d.showMessageBox(messageText(d, 'cellEditorsAddin', `NotImplemented: {0} requires the cell editors add-in.`, [commandName]), 'SpreadJS Designer', 1);
    return;
  }
  // Prefill from the cell's current type of the same class, else from a fresh instance.
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const current = (() => {
    const si = internals(sheet) as unknown as {
      _getStyleProperty?: (row: number, col: number, prop: string) => unknown;
    };
    return typeof si._getStyleProperty === 'function'
      ? (si._getStyleProperty(row, col, 'cellType') as Record<string, unknown> | null)
      : null;
  })();
  const instance = new (Ctor as new () => Record<string, unknown>)();
  /* TASK 144: the editable settings live on the instance itself (Diagonal, DataObject,
   * RangeTemplate) or inside its `props` record (Button, CheckBox, ComboBox, the list
   * types); show every plain setting except the identity/layout keys. */
  const SETTING_SKIP = new Set(['typeName', 'props', 'sheet', 'row', 'col', 'rowCount', 'colCount', 'extra']);
  const propsOf = (v: Record<string, unknown>): Record<string, unknown> =>
    v.props && typeof v.props === 'object' ? (v.props as Record<string, unknown>) : {};
  const fields = Array.from(new Set([
    ...Object.keys(instance).filter((key) => !SETTING_SKIP.has(key) && ['string', 'number', 'boolean'].includes(typeof instance[key])),
    ...Object.keys(propsOf(instance)).filter((key) => ['string', 'number', 'boolean'].includes(typeof propsOf(instance)[key])),
  ]));
  const data: Record<string, unknown> = { dialogTitle: dialog.title, cellTypeCommand: commandName };
  for (const key of fields) {
    const same = current && current.constructor === instance.constructor;
    const fromCurrent = same ? (key in propsOf(current as Record<string, unknown>) ? propsOf(current as Record<string, unknown>)[key] : (current as Record<string, unknown>)[key]) : undefined;
    const own = key in propsOf(instance) ? propsOf(instance)[key] : instance[key];
    data[key] = same && fromCurrent !== undefined ? fromCurrent : own;
    data[key] = typeof data[key] === 'string' || typeof data[key] === 'number' ? data[key] : String(data[key] ?? '');
  }
  d.showDialog(dialog.template, data, (submit: Record<string, unknown>) => {
    const next = new (Ctor as new () => Record<string, unknown>)();
    for (const key of fields) {
      const raw = (submit as Record<string, unknown>)[key];
      if (raw === undefined || raw === '') continue;
      const target: Record<string, unknown> =
        key in propsOf(next) ? propsOf(next) : (next as Record<string, unknown>);
      const previous = target[key];
      target[key] = typeof previous === 'number' ? Number(raw) : typeof previous === 'boolean' ? raw === true || raw === 'true' : raw;
    }
    for (const range of activeRanges(sheet))
      for (let r = range.row; r < range.row + Math.max(1, range.rowCount); r++)
        for (let c = range.col; c < range.col + Math.max(1, range.colCount); c++)
          internals(sheet)._setStyleProperty(r, c, 'cellType', next);
    d.invalidate();
  });
}
export function clearSelectionCellDropdown(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet))
    for (let row = range.row; row < range.row + Math.max(1, range.rowCount); row++)
      for (let col = range.col; col < range.col + Math.max(1, range.colCount); col++)
        internals(sheet)._setStyleProperty(row, col, 'cellButtons', []);
  d.invalidate();
}
