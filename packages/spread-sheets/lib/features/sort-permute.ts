import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import { GC } from '../generated/enums.ts';
import type { CellData } from '../sheet-common.ts';
import { Comment } from '../comments.ts';

import { type JsonRecord } from '../serialization.ts';
import { moveSortedCells } from './sort-cell-cycles.ts';

export function permuteSortedCells(
  sheet: Worksheet,
  range: Range,
  byRows: boolean,
  count: number,
  order: number[],
): { row: number; col: number }[] {
  // Move whole cell records through the store. The 19.2.5 probe (`.probe/t78/
  // dbg-sort-events.mjs`) shows the trial carries formulas with their cells and
  // shifts their relative references by the same delta, moves styles, tags,
  // validators and hyperlinks, relocates comments, recalculates dependents and
  // raises exactly one RangeChanged (action `sort`) — no RangeSorting/RangeSorted,
  // no per-cell CellChanged/ValueChanged.
  const VIEW = GC.Spread.Sheets.SheetArea.viewport;
  const areaData = sheet.areas.get(VIEW);
  const cellAt = (r: number, c: number): CellData | undefined => {
    const meta = areaData?.cells.peek(r, c);
    if (meta) return meta;
    const numeric = areaData?.cells.getValue(r, c);
    return numeric === undefined ? undefined : { value: numeric };
  };
  const changedCells: { row: number; col: number }[] = [];
  const inv = new Int32Array(count);
  for (let target = 0; target < count; target++) inv[order[target]!] = target;

  sheet.suspendCalcService();
  sheet.suspendPaint();
  try {
    // Comments ride along with their cells: collect, drop and re-place them.
    const notes: { row: number; col: number; json: JsonRecord }[] = [];
    for (const comment of sheet.comments.all())
      if (range.contains(comment.rowIndex(), comment.colIndex())) {
        notes.push({
          row: comment.rowIndex(),
          col: comment.colIndex(),
          json: comment.toJSON(),
        });
        sheet.comments.remove(comment.rowIndex(), comment.colIndex());
      }
    moveSortedCells(
      sheet,
      range,
      byRows,
      order,
      count,
      inv,
      changedCells,
      areaData,
      cellAt,
    );
    for (const note of notes) {
      const moved = byRows ? inv[note.row - range.row]! : note.row - range.row;
      const cross = byRows ? note.col - range.col : inv[note.col - range.col]!;
      const comment = new Comment();
      comment.fromJSON(note.json);
      sheet.comments.set(range.row + moved, range.col + cross, comment);
    }
    sheet.batch.invalidate();
  } finally {
    sheet.resumePaint();
    sheet.resumeCalcService();
  }
  return changedCells;
}
