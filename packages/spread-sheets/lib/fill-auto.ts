/**
 * Worksheet.fillAuto (TASK 46 item 2): pattern fill over a whole range, seeded
 * from a start range. Every rule below reproduces values observed on the trial
 * through the public API (.probe/api-sweep-probe.mjs segments fa46c/fa46d/fa46e):
 *
 *  - `fillType` must be 0..4 (direction/linear/growth/date/auto); an invalid
 *    fillType (or missing options) fills nothing.
 *  - `direction` must be 0..3 (left/right/up/down); an invalid direction fills nothing.
 *  - `series` defaults to column when missing/invalid (trial: series "both" filled as column).
 *  - The whole range must overlap the start range; disjoint ranges fill nothing.
 *  - Fill cells = whole-range length minus the overlap with the start block, laid out on the
 *    chosen side next to the start block; they spill past the whole range's edge when they do not
 *    fit in it, and a side with no room inside the range makes the trial fill the opposite side
 *    instead (TASK 155 item 4, see `fillLine` below).
 *  - Plain number lines extend arithmetically (step from the first two values, +1 for a
 *    single value, step 0 constant); growth mode uses a geometric ratio; date lines
 *    extend by their day delta (+1 day for a single date); the direction/date fill types
 *    copy the line's first value; month and weekday names cycle through the calendar
 *    lists; text sharing an affix pair with trailing numbers increments the number part
 *    (zero padding preserved); any other text line repeats the start pattern.
 *  - Start cells holding formulas are replicated with relative reference shifts; plain
 *    cells in such a line advance by (lineLength - 1) per repeat
 *    (trial: [1, =A1+1] -> 1,2,2,3,3,4; [1,2,=A1+A2] -> 1,2,3,3,4,7).
 */
import { Range } from './primitives.ts';
import { adjustFormula } from './range.ts';
import type { Worksheet } from './worksheet.ts';
import { fillLine } from './fill-line.ts';

export { calendarCycle } from './fill-calendar.ts';
export { detectFillSeries } from './fill-series.ts';
export type { Series } from './fill-series.ts';

interface FillOptions {
  fillType?: unknown;
  series?: unknown;
  direction?: unknown;
}

export function fillAuto(
  sheet: Worksheet,
  startRange: Range,
  wholeRange: Range,
  options: FillOptions,
): void {
  const isRange = (range: Range): boolean =>
    !!range &&
    typeof range.row === 'number' &&
    typeof range.col === 'number' &&
    typeof range.rowCount === 'number' &&
    typeof range.colCount === 'number';
  if (!isRange(startRange) || !isRange(wholeRange)) return;
  for (const r of [startRange, wholeRange])
    if (
      !Number.isSafeInteger(r.row) ||
      !Number.isSafeInteger(r.col) ||
      !Number.isSafeInteger(r.rowCount) ||
      !Number.isSafeInteger(r.colCount) ||
      r.row < 0 ||
      r.col < 0 ||
      r.rowCount < 1 ||
      r.colCount < 1
    )
      throw new RangeError(
        'Row, column, rowCount and colCount must be non-negative safe integers.',
      );
  const fillType = Number(options?.fillType);
  if (![0, 1, 2, 3, 4].includes(fillType)) return; // trial: an invalid fillType fills nothing
  const direction = Number(options?.direction);
  if (![0, 1, 2, 3].includes(direction)) return; // trial: an invalid direction fills nothing
  const rowSeries = Number(options?.series) === 1; // default/invalid series behaves as column

  const overlapRow =
    wholeRange.row < startRange.row + startRange.rowCount &&
    startRange.row < wholeRange.row + wholeRange.rowCount;
  const overlapCol =
    wholeRange.col < startRange.col + startRange.colCount &&
    startRange.col < wholeRange.col + wholeRange.colCount;
  if (!overlapRow || !overlapCol) return; // trial: a disjoint whole range fills nothing
  /* TASK 155 item 4 (probe `.probe/t155/p-round4.json`): the start block must sit INSIDE the whole
   * range. `p10` (start rows 5..6, whole range rows 0..5 — the block pokes out of the range's far
   * edge) fills nothing on the trial even though the ranges overlap, while `p7`/`g3` (block inside)
   * fill. Containment, not mere overlap, is the trial's gate. */
  if (
    wholeRange.row > startRange.row ||
    startRange.row + startRange.rowCount > wholeRange.row + wholeRange.rowCount
  )
    return;
  if (
    wholeRange.col > startRange.col ||
    startRange.col + startRange.colCount > wholeRange.col + wholeRange.colCount
  )
    return;

  // fillType 0 (direction) and 3 (date): the trial copies the first start cell across
  // the entire whole range, including the start cells themselves (fa46c dateFill probe:
  // a start cell holding Jan3 became Jan2).
  if (fillType === 0 || fillType === 3) {
    const firstFormula = sheet.getFormula(startRange.row, startRange.col);
    const firstValue = sheet.getValue(startRange.row, startRange.col);
    for (let r = wholeRange.row; r < wholeRange.row + wholeRange.rowCount; r++)
      for (
        let c = wholeRange.col;
        c < wholeRange.col + wholeRange.colCount;
        c++
      ) {
        if (r === startRange.row && c === startRange.col) continue;
        if (typeof firstFormula === 'string' && firstFormula.length)
          sheet.setFormula(
            r,
            c,
            adjustFormula(firstFormula, r - startRange.row, c - startRange.col),
          );
        else {
          sheet.setFormula(r, c, null);
          sheet.setValue(r, c, firstValue);
        }
      }
    return;
  }

  const columnSeries = !rowSeries;
  if (
    columnSeries
      ? direction === 0 || direction === 1
      : direction === 2 || direction === 3
  )
    return; // axis mismatch

  if (rowSeries) {
    const rowLo = Math.max(wholeRange.row, startRange.row);
    const rowHi = Math.min(
      wholeRange.row + wholeRange.rowCount - 1,
      startRange.row + startRange.rowCount - 1,
    );
    for (let row = rowLo; row <= rowHi; row++)
      fillLine(
        sheet,
        row,
        startRange.col,
        1,
        startRange.colCount,
        wholeRange.col,
        wholeRange.col + wholeRange.colCount - 1,
        fillType,
      );
  } else {
    const colLo = Math.max(wholeRange.col, startRange.col);
    const colHi = Math.min(
      wholeRange.col + wholeRange.colCount - 1,
      startRange.col + startRange.colCount - 1,
    );
    for (let col = colLo; col <= colHi; col++)
      fillLine(
        sheet,
        col,
        startRange.row,
        0,
        startRange.rowCount,
        wholeRange.row,
        wholeRange.row + wholeRange.rowCount - 1,
        fillType,
      );
  }
}
