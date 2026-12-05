import type { DesignerApi as Designer } from '../../designer-api.ts';
import { hyperlinkWriter, recordView } from '../../core-internals.ts';
import type { Worksheet } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyHyperlinkCommands: BuiltinAction = (
  d,
  name,
  args,
  _sheet,
  _value,
) => {
  switch (name) {
    case 'removeHyperlink': {
      // TASK 157 item 6 (`.probe/t157/k46-link-comment.mjs`, `k55-comment-undo.mjs`, 19.2.5 trial):
      // the cell menu's "Remove Hyperlink" clears ONE cell's link and is undoable
      // (`Designer.removeHyperlink`). The trial's computed style afterwards carries NO link color
      // (`getActualStyle(5,5).foreColor === null` in k55, undo restores `#0563c1` with the link),
      // so the cell's own style must stop inheriting the `Hyperlink` named style: materialise what
      // the cell itself already carries and drop the parent link.
      const sheet = activeSheet(d);
      const row = Number(args.row),
        col = Number(args.col);
      if (Number.isFinite(row) && Number.isFinite(col))
        clearHyperlinkCell(d, sheet, row, col);
      return;
    }
    case 'removeHyperlinks': {
      const sheet = activeSheet(d);
      // Trial (TASK 75 r4, Remove Hyperlink probe): the command materialises the cell's
      // computed style with `textDecoration: 0` — on every cell of the range, even one
      // that never had a hyperlink. TASK 157 item 6 (`.probe/t157/k55-comment-undo.mjs`) adds the
      // link-style side of the same materialisation: after the removal the computed style carries
      // no link color (`getActualStyle().foreColor === null`).
      for (const range of activeRanges(sheet))
        for (
          let row = Math.max(0, range.row);
          row < range.row + Math.max(1, range.rowCount);
          row++
        )
          for (
            let col = Math.max(0, range.col);
            col < range.col + Math.max(1, range.colCount);
            col++
          )
            clearHyperlinkCell(d, sheet, row, col);
      return;
    }
    default:
      return unhandledAction;
  }
};

/** TASK 157 item 6: clear one cell's hyperlink and its link-style inheritance — see the
 *  `removeHyperlink` / `removeHyperlinks` cases: the trial's computed style after a removal carries
 *  no link color (`k55`: `getActualStyle(5,5).foreColor === null`), so the cell keeps only its OWN
 *  style fields and drops the `Hyperlink` named-style parent. */
function clearHyperlinkCell(
  d: Designer,
  sheet: Worksheet,
  row: number,
  col: number,
): void {
  hyperlinkWriter(sheet).setHyperlink(row, col, null);
  const style = recordView(new d.gc.Spread.Sheets.Style());
  const own = sheet.getStyle(row, col);
  if (own) {
    for (const [key, value] of Object.entries(recordView(own))) {
      if (
        value === undefined ||
        key === 'name' ||
        key === 'parentName' ||
        typeof value === 'function'
      )
        continue;
      style[key] = value;
    }
  }
  style.textDecoration = 0;
  sheet.setStyle(row, col, style);
}
