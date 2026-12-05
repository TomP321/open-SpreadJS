import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Workbook } from '../../core-internals.ts';
import { createStyle, recordView } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';
import { cellTypeStyleTemplate } from './templates.ts';
import { CELL_STYLES } from './gallery.ts';

/** Copy one resolved style's own (defined) fields into a fresh Style. `name` and `parentName`
 *  are skipped so the caller can set the new parent link. Mirrors the official gallery, which
 *  materialises the previously resolved properties into the cell style and re-points parentName. */
function copyStyleFields(source: object | null, target: object): void {
  if (!source) return;
  const from = recordView(source),
    to = recordView(target);
  for (const [key, value] of Object.entries(from)) {
    if (
      value === undefined ||
      key === 'name' ||
      key === 'parentName' ||
      typeof value === 'function'
    )
      continue;
    to[key] = value;
  }
}

/** Register one cell-type named style on the workbook if not present yet (official registers lazily). */
export function registerCellStyleTemplate(d: Designer, name: string): void {
  const wb: Workbook = d.getWorkbook();
  if (wb.getNamedStyle(name)) return;
  const def = cellTypeStyleTemplate(name);
  if (!def) return;
  const style = new d.gc.Spread.Sheets.Style();
  Object.assign(style, def);
  wb.addNamedStyle(style);
}

/** Point every selected cell's style at a workbook named style through its `parentName`. */
function setCellStyleParentName(d: Designer, name: string): void {
  const sheet = activeSheet(d),
    GC = d.gc;
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row),
      c = Math.max(0, range.col);
    const rc =
      range.rowCount < 0 ? sheet.getRowCount() : Math.max(1, range.rowCount);
    const cc =
      range.colCount < 0 ? sheet.getColumnCount() : Math.max(1, range.colCount);
    if (rc * cc > 4096) {
      // Very large selection: skip the per-cell merge of previous resolved styles.
      // Options-object form of our core's Style constructor (the contract lists positional args only).
      sheet
        .getRange(r, c, rc, cc)
        .setStyle(createStyle(GC, { parentName: name }));
      continue;
    }
    for (let row = r; row < r + rc; row++) {
      for (let col = c; col < c + cc; col++) {
        const style = new GC.Spread.Sheets.Style();
        copyStyleFields(sheet.getStyle(row, col), style);
        style.parentName = name;
        sheet.setStyle(row, col, style);
      }
    }
  }
}

/** Register one built-in gallery style as a workbook named style (trial materialization,
 *  TASK 111): exact properties from `built` (theme tokens kept as tokens, `builtInId` marker). */
function registerBuiltInStyle(
  d: Designer,
  name: string,
  props: Record<string, unknown>,
): void {
  const wb: Workbook = d.getWorkbook();
  if (wb.getNamedStyle(name)) return;
  const style = new d.gc.Spread.Sheets.Style();
  Object.assign(style, props);
  style.name = name;
  wb.addNamedStyle(style);
}

export function applyCellStyle(d: Designer, value: string): void {
  const wb: Workbook = d.getWorkbook();
  const item = CELL_STYLES.find((s) => (s.value ?? s.name) === value);
  if (item?.kind === 'cellType') {
    // Every cellType gallery entry has a template value; the general gallery type is optional.
    const templateName = item.value as string;
    registerCellStyleTemplate(d, templateName);
    setCellStyleParentName(d, templateName);
    return;
  }
  if (!item && wb.getNamedStyle(value)) {
    // Custom section tile: a user-created workbook named style (see New Cell Style...).
    setCellStyleParentName(d, value);
    return;
  }
  if (item) {
    // TASK 111: the trial registers the built-in as a workbook named style and the cell keeps
    // only its base defaults plus `parentName` — verified black-box (getStyle().toJSON()).
    registerBuiltInStyle(d, item.name, { ...(item.built ?? item.style ?? {}) });
    setCellStyleParentName(d, item.name);
  }
}
