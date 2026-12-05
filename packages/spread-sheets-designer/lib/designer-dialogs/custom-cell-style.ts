import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Style } from '../core-internals.ts';
import { recordView } from '../core-internals.ts';
import { activeSheet } from '../commands/actions.ts';

/** Snapshot of the active cell's own resolved style (the draft Format... edits), normalized at
 *  creation time into the trial's named-style shape (TASK 111 black-box dumps). */
export function newCellStyleSnapshot(d: Designer): Style {
  const GC = d.gc;
  const sheet = activeSheet(d);
  const sel = sheet.getSelections()[0] ?? {
    row: sheet.getActiveRowIndex(),
    col: sheet.getActiveColumnIndex(),
  };
  const actual = recordView(
    sheet.getActualStyle(Math.max(0, sel.row), Math.max(0, sel.col)),
  );
  const style = new GC.Spread.Sheets.Style();
  const target = recordView(style);
  for (const [key, value] of Object.entries(actual)) {
    if (value === undefined || key === 'name' || typeof value === 'function')
      continue;
    target[key] = value;
  }
  return style;
}
export function createCustomCellStyle(d: Designer, name: string): void {
  const trimmed = String(name ?? '').trim();
  if (!trimmed) return;
  const style = d.newCellStyleDraft ?? newCellStyleSnapshot(d);
  d.newCellStyleDraft = undefined;
  const target: Record<string, unknown> = recordView(style);
  // The trial writes the resolved snapshot as `fontStyle fontWeight <pt> <family>`, keeps the
  // size in points, drops theme bookkeeping (themeFont/imeMode/hidden) and materializes the
  // style's default members (probed empty-selection snapshot in the official trial).
  const sizeRaw = String(target.fontSize ?? '11pt');
  const sizeNumber = parseFloat(sizeRaw);
  const sizePt = /pt$/i.test(sizeRaw)
    ? sizeRaw.replace(/\s*pt$/i, '')
    : String(Math.round(sizeNumber * 0.75 * 100) / 100);
  const italic =
    /italic/i.test(String(target.fontStyle ?? '')) ||
    /italic/i.test(String(target.font ?? ''))
      ? 'italic'
      : 'normal';
  const bold =
    /bold|600|700|800|900/i.test(String(target.fontWeight ?? '')) ||
    /bold/i.test(String(target.font ?? ''))
      ? 'bold'
      : 'normal';
  const family = String(target.fontFamily ?? '').trim() || 'Calibri';
  const hex = (v: unknown): unknown =>
    typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v.trim())
      ? v.trim().toUpperCase()
      : v;
  style.font = `${italic} ${bold} ${sizePt}pt ${family}`;
  // Set the parts after the shorthand: the trial's snapshot carries fontStyle/fontWeight as
  // explicit nulls plus point sizes, and our font setter would otherwise repopulate them.
  target.fontStyle = null;
  target.fontWeight = null;
  target.fontSize = `${sizePt}pt`;
  target.fontFamily = family;
  if (target.formatter === undefined) target.formatter = 'General';
  if (target.backColor === undefined) target.backColor = '';
  else target.backColor = hex(target.backColor);
  if (target.foreColor === undefined) target.foreColor = '#000000';
  else target.foreColor = hex(target.foreColor);
  if (target.hAlign === undefined) target.hAlign = 3;
  if (target.vAlign === undefined) target.vAlign = 0;
  target.locked = target.locked === undefined ? true : !!target.locked;
  if (target.textIndent === undefined) target.textIndent = 0;
  if (target.wordWrap === undefined) target.wordWrap = false;
  if (target.showEllipsis === undefined) target.showEllipsis = false;
  if (target.shrinkToFit === undefined) target.shrinkToFit = false;
  if (target.textDecoration === undefined) target.textDecoration = 0;
  if (target.watermark === undefined) target.watermark = '';
  if (target.cellPadding === undefined) target.cellPadding = '0 0 0 0';
  if (target.labelOptions === undefined)
    target.labelOptions = {
      alignment: 0,
      visibility: 2,
      foreColor: '#808080',
      font: '11pt Calibri',
      margin: '0 0 0 0',
    };
  if (target.cellButtons === undefined) target.cellButtons = [];
  if (target.allowEditInCell === undefined) target.allowEditInCell = true;
  if (target.borderRadius === undefined) target.borderRadius = '0 0 0 0';
  for (const key of ['hidden', 'imeMode', 'themeFont']) delete target[key];
  style.name = trimmed;
  d.getWorkbook().addNamedStyle(style);
  d.invalidate();
}
