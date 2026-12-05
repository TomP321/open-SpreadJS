import type {
  ClipboardData,
  ClipCell,
  DesignerApi as Designer,
} from '../../designer-api.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function copySelection(d: Designer, cut: boolean): ClipboardData | null {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  if (!range) return null;
  const r = Math.max(0, range.row),
    c = Math.max(0, range.col);
  const rc = range.rowCount < 0 ? sheet.getRowCount() - r : range.rowCount;
  const cc = range.colCount < 0 ? sheet.getColumnCount() - c : range.colCount;
  const cells: ClipCell[][] = [];
  for (let row = 0; row < rc; row++) {
    const line: ClipCell[] = [];
    for (let col = 0; col < cc; col++)
      line.push({
        value: sheet.getValue(r + row, c + col),
        formula: sheet.getFormula(r + row, c + col),
        style: sheet.getStyle(r + row, c + col),
      });
    cells.push(line);
  }
  const data: ClipboardData = {
    cells,
    cut,
    sheet,
    range: { row: r, col: c, rowCount: rc, colCount: cc },
  };
  d._clipboard = data;
  const text = cells
    .map((line) =>
      line
        .map((cell) =>
          cell.formula ? `=${cell.formula}` : String(cell.value ?? ''),
        )
        .join('\t'),
    )
    .join('\n');
  try {
    void navigator.clipboard?.writeText(text);
  } catch {
    /* clipboard permission is optional */
  }
  return data;
}
