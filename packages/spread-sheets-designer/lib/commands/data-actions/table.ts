import type { DesignerApi as Designer } from '../../designer-api.ts';
import { resolveReference } from '../../dialogs/GoToDialogs.tsx';
import { activeRanges, activeSheet, selectionBounds } from '../base.ts';

export function applyTable(d: Designer, styleName: string): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  if (!range) return;
  const r = Math.max(0, range.row),
    c = Math.max(0, range.col);
  const rc = range.rowCount < 0 ? sheet.getRowCount() - r : range.rowCount;
  const cc = range.colCount < 0 ? sheet.getColumnCount() - c : range.colCount;
  let name = 'Table1',
    i = 1;
  while (sheet.tables.findByName(name)) name = `Table${++i}`;
  /* TASK 144 (battery `formatTableListContent` with the `{}` payload): the gallery's "None"
   * entry creates the table WITHOUT a style (the serialized table carries no `style` key);
   * an empty style name reaches the core as an empty TableTheme, which `getStyleName()`
   * answers undefined for. */
  const style =
    styleName === '' ? new d.gc.Spread.Sheets.Tables.TableTheme() : styleName;
  const table = sheet.tables.add(name, r, c, rc, cc, style);
  // TASK 111 (trial probe): a table applied from the Format as Table gallery serializes with
  // `showResizeHandle: true` (the core default stays false — API-added tables do not carry it).
  table?.showResizeHandle?.(true);
}

export function applyTableCell(
  d: Designer,
  data: Record<string, unknown>,
): void {
  const fallback = activeSheet(d);
  /* TASK 109: the table spans the dialog's range editor (what the user typed),
   * not the old selection — the trial creates a 1x1 table when the range says $B$2. */
  const resolved =
    typeof data.range === 'string' ? resolveReference(d, data.range) : null;
  const sheet = resolved?.sheet ?? fallback;
  const { row, col, rowCount, colCount } =
    resolved?.bounds ?? selectionBounds(sheet);
  let table = sheet.tables
    .all()
    .find((item) => item.range && item.range().contains(row, col));
  if (!table) {
    let name = 'Table1',
      i = 1;
    while (sheet.tables.findByName(name)) name = `Table${++i}`;
    table = sheet.tables.add(
      name,
      row,
      col,
      Math.max(1, rowCount),
      Math.max(1, colCount),
      String(data.tableStyle ?? 'medium2'),
    );
    /* Trial-measured: a designer-created table shows the corner resize handle by default. */
    table.showResizeHandle?.(true);
  }
  /* TASK 109: the trial never overwrites an existing header cell (its 1x1 table
   * from B2 keeps the value 120); only blank header cells get the auto name. */
  const headers = Array.isArray(data.headers) ? data.headers : null;
  if (data.hasHeaders !== false && headers)
    for (let c = 0; c < colCount; c++)
      if (sheet.getValue(row, col + c) == null)
        sheet.setValue(row, col + c, headers[c] ?? `Column${c + 1}`);
}
