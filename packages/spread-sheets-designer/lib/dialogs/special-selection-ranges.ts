import type { Bounds } from '../data-engine.ts';
import type { Worksheet } from '../core-internals.ts';

export interface SheetSelectionResult {
  ranges: Bounds[];
  active: { row: number; col: number };
}

/** The Go To scope: the active selection, or the whole sheet for a lone cell. */
export function specialScope(sheet: Worksheet): Bounds {
  const selection = sheet.getSelections()[0];
  const row = Math.max(0, selection?.row ?? sheet.getActiveRowIndex());
  const col = Math.max(0, selection?.col ?? sheet.getActiveColumnIndex());
  const rowCount = selection && selection.rowCount > 0 ? selection.rowCount : 1;
  const colCount = selection && selection.colCount > 0 ? selection.colCount : 1;
  if (rowCount === 1 && colCount === 1)
    return {
      row: 0,
      col: 0,
      rowCount: sheet.getRowCount(),
      colCount: sheet.getColumnCount(),
    };
  return { row, col, rowCount, colCount };
}

export function boundingRange(
  cells: { row: number; col: number }[],
  scope: Bounds,
): SheetSelectionResult | null {
  void scope;
  if (!cells.length) return null;
  let top = cells[0]!.row,
    left = cells[0]!.col,
    bottom = top,
    right = left;
  for (const cell of cells) {
    top = Math.min(top, cell.row);
    left = Math.min(left, cell.col);
    bottom = Math.max(bottom, cell.row);
    right = Math.max(right, cell.col);
  }
  return {
    ranges: [
      {
        row: top,
        col: left,
        rowCount: bottom - top + 1,
        colCount: right - left + 1,
      },
    ],
    active: { row: cells[0]!.row, col: cells[0]!.col },
  };
}

/** TASK 111 (trial probes): Go To Special selects the matching cells grouped into ranges. The
 *  trial's grouping is row-major: contiguous horizontal runs within a row merge first (a full
 *  blank row is one [r,0,1,w] strip), then runs that are identical in column span on consecutive
 *  rows merge vertically (a solid block → one rectangle, a vertical formula strip → one [r,c,h,1]).
 *  Non-adjacent matches never merge, so no range ever covers a non-matching cell.
 *  Probes: 3x3 constant block -> [0,0,3,3]; F2:F5 -> [1,5,4,1]; scattered blanks -> row strips. */
export function runRanges(
  cells: { row: number; col: number }[],
): SheetSelectionResult | null {
  if (!cells.length) return null;
  const set = new Set(cells.map((cell) => `${cell.row},${cell.col}`));
  // Horizontal runs per row.
  const byRow = new Map<number, Array<{ start: number; end: number }>>();
  for (const cell of [...cells].sort(
    (a, b) => a.row - b.row || a.col - b.col,
  )) {
    const runs = byRow.get(cell.row) ?? [];
    byRow.set(cell.row, runs);
    const last = runs[runs.length - 1];
    if (last && cell.col === last.end + 1 && set.has(`${cell.row},${cell.col}`))
      last.end = cell.col;
    else runs.push({ start: cell.col, end: cell.col });
  }
  // Merge a run upward/downward while the row below repeats the exact same [start,end].
  const rows = [...byRow.keys()].sort((a, b) => a - b);
  const consumed = new Set<string>();
  const ranges: Bounds[] = [];
  for (const row of rows) {
    for (const run of byRow.get(row)!) {
      const key = `${row},${run.start},${run.end}`;
      if (consumed.has(key)) continue;
      let height = 1;
      for (;;) {
        const next = byRow.get(row + height);
        if (
          !next ||
          !next.some((r) => r.start === run.start && r.end === run.end)
        )
          break;
        // only merge if that lower run is not already partly consumed
        if (consumed.has(`${row + height},${run.start},${run.end}`)) break;
        consumed.add(`${row + height},${run.start},${run.end}`);
        height++;
      }
      ranges.push({
        row,
        col: run.start,
        rowCount: height,
        colCount: run.end - run.start + 1,
      });
    }
  }
  return { ranges, active: { row: ranges[0]!.row, col: ranges[0]!.col } };
}

/** TASK 149 (ex/gotospecial r-Row-differences/r-Column-differences-ok): merge per-row ranges that
 *  share their column span and touch vertically (and the column mirror) into maximal selections;
 *  the trial makes the first merged selection's top-left the active cell. */
export function mergeRanges(ranges: Bounds[]): SheetSelectionResult | null {
  if (!ranges.length) return null;
  const merged = [...ranges];
  let changed = true;
  while (changed) {
    changed = false;
    outer: for (let i = 0; i < merged.length; i++) {
      for (let j = i + 1; j < merged.length; j++) {
        const a = merged[i]!,
          b = merged[j]!;
        const vertical =
          a.col === b.col &&
          a.colCount === b.colCount &&
          a.row + a.rowCount === b.row;
        const horizontal =
          a.row === b.row &&
          a.rowCount === b.rowCount &&
          a.col + a.colCount === b.col;
        if (vertical) {
          merged[i] = {
            row: a.row,
            col: a.col,
            rowCount: a.rowCount + b.rowCount,
            colCount: a.colCount,
          };
          merged.splice(j, 1);
          changed = true;
          break outer;
        }
        if (horizontal) {
          merged[i] = {
            row: a.row,
            col: a.col,
            rowCount: a.rowCount,
            colCount: a.colCount + b.colCount,
          };
          merged.splice(j, 1);
          changed = true;
          break outer;
        }
      }
    }
  }
  return {
    ranges: merged,
    active: { row: merged[0]!.row, col: merged[0]!.col },
  };
}
