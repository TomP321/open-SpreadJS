import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet, selectionBounds } from '../commands/base.ts';
import { emptyTableTheme } from '../core-internals.ts';

/** The gallery's "Clear" (trial: the table under the cursor loses its style).
 *  TASK 144 (battery `clearTableStyle` on a table-less sheet): when the selection is NOT
 *  in a table the trial CREATES one — the plain sheet's current data region becomes
 *  `Table1` with the default `medium2` style and `showResizeHandle: true`. (TASK 77
 *  probe `.probe/t77/run/t77-tablefixture.json` covers the table-present path.) */
export function clearTableStyleOfSelection(designer: Designer): void {
  const sheet = activeSheet(designer);
  const bounds = selectionBounds(sheet);
  const table = sheet.tables
    .all()
    .find((item) =>
      item.range().contains(Math.max(0, bounds.row), Math.max(0, bounds.col)),
    );
  if (!table) {
    /* TASK 144 (battery `clearTableStyle`): the created table spans the SELECTION exactly
     * (`rowCount: 5`, no current-region growth), unlike the Format-as-Table galleries. */
    const row = Math.max(0, bounds.row),
      col = Math.max(0, bounds.col);
    const rowCount = Math.max(1, bounds.rowCount),
      colCount = Math.max(1, bounds.colCount);
    let name = 'Table1',
      i = 1;
    while (sheet.tables.findByName(name)) name = `Table${++i}`;
    const created = sheet.tables.add(
      name,
      row,
      col,
      rowCount,
      colCount,
      'medium2',
    );
    created?.showResizeHandle?.(true);
    designer.invalidate();
    return;
  }
  /* Trial (TASK 77 probe `.probe/t77/run/t77-tablefixture.json`): after the Clear the table keeps a
   * style object whose `name()` is empty (the serialized table omits the `style` key) and reading the
   * cell styles through the table still works. Writing a bare `null` instead left the core paint path
   * a value without `_style` to dereference — the first Clear Table Style killed our designer's grid
   * for the rest of the sweep session (the TASK 75 zoomSelection harness artifact). */
  table.style(emptyTableTheme(designer.gc));
  /* Trial (TASK 75 sweep): clearing a table style also materialises the default
   * `showResizeHandle: true` in the serialized table. */
  table.showResizeHandle(true);
  designer.invalidate();
}
