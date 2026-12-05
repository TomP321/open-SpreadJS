/**
 * `Worksheet.getUsedRange(type)`: the bounding box of everything the sheet uses
 * of the requested `UsedRangeType` kind, as a `Range`, or `null` when the sheet
 * has nothing of that kind. Like the trial, calling it without a type answers
 * `null`, formulas count as data, and a kind that spans a whole axis (row or
 * column grouping, row and column styles) keeps the `-1` extent.
 *
 * Kinds belonging to modules we do not model yet (`shape`, `chart`, `picture`,
 * `sparkLine`, `slicer`, `pivottable`, `dataRange`, `filter`, `table`,
 * `threadedComment`, `conditionFormat`) answer `null`; see docs/STATUS.md.
 */
import { GC } from '../generated/enums.ts';
import { Style, getFont, type Range } from '../primitives.ts';
import type { Worksheet } from '../worksheet.ts';
import { union, type Box } from './used-range-union.ts';

const USED = GC.Spread.Sheets.UsedRangeType;
const SheetArea = GC.Spread.Sheets.SheetArea;
const AREAS = [
  SheetArea.viewport,
  SheetArea.rowHeader,
  SheetArea.colHeader,
  SheetArea.corner,
];

export function usedRange(
  sheet: Worksheet,
  type: number | undefined,
): Range | null {
  if (type === undefined) return null;
  const all = type >>> 0 === USED.all >>> 0;
  const has = (kind: number) => all || (type & kind) === kind;
  const boxes: Box[] = [];
  for (const area of AREAS) {
    const data = sheet.area(area);
    if (
      has(USED.data) ||
      has(USED.formula) ||
      has(USED.style) ||
      has(USED.tag) ||
      has(USED.dataValidation)
    )
      for (const [row, col, cell] of data.cells.entries()) {
        const included =
          (has(USED.data) &&
            ((cell.value !== undefined && cell.value !== null) ||
              cell.formula ||
              cell.defaultValue !== undefined)) ||
          (has(USED.formula) && cell.formula) ||
          (has(USED.style) &&
            cell.style &&
            (typeof cell.style === 'string' ||
              Object.keys(cell.style).length ||
              (cell.style instanceof Style &&
                getFont(cell.style) !== undefined))) ||
          (has(USED.tag) && cell.tag !== undefined) ||
          (has(USED.dataValidation) && cell.validator);
        if (included) boxes.push({ row, col, rowCount: 1, colCount: 1 });
      }
    if (has(USED.span))
      for (const span of data.spans)
        boxes.push({
          row: span.row,
          col: span.col,
          rowCount: span.rowCount,
          colCount: span.colCount,
        });
    if (has(USED.rowStyle))
      for (const row of data.rowStyles.keys())
        boxes.push({ row, col: 0, rowCount: 1, colCount: -1 });
    if (has(USED.colStyle))
      for (const col of data.colStyles.keys())
        boxes.push({ row: 0, col, rowCount: -1, colCount: 1 });
  }
  if (has(USED.comment))
    for (const [row, col] of sheet.comments.positions())
      boxes.push({ row, col, rowCount: 1, colCount: 1 });
  if (has(USED.axis)) {
    // The trial reports the whole grouped run (summary and detail rows) and
    // keeps the `-1` extent on the crossed axis.
    // Preserve the tuple pairing between each outline and its axis flag.
    for (const [outline, vertical] of [
      [sheet.rowOutlines, true],
      [sheet.columnOutlines, false],
    ] as const) {
      // The outline serializer returns the run items in an open JSON record.
      const items = (outline.toJSON().items as unknown[] | undefined) ?? [];
      let run = -1;
      const flush = (end: number): void => {
        if (run < 0 || end < run) return;
        boxes.push(
          vertical
            ? { row: run, col: 0, rowCount: end - run + 1, colCount: -1 }
            : { row: 0, col: run, rowCount: -1, colCount: end - run + 1 },
        );
        run = -1;
      };
      for (let index = 0; index < items.length; index++) {
        if (items[index]) {
          if (run < 0) run = index;
        } else flush(index - 1);
      }
      flush(items.length - 1);
    }
  }
  return union(boxes);
}
