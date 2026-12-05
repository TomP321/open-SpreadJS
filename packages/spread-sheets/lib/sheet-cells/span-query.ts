import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function getSpan(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): Range | null {
  return sheet.area(area).spans.find((s) => s.contains(row, col)) ?? null;
}

export function getSpans(
  sheet: Worksheet,
  range?: Range,
  area = VIEW,
): Range[] {
  return sheet
    .area(area)
    .spans.filter(
      (s) =>
        !range ||
        s.intersect(range.row, range.col, range.rowCount, range.colCount),
    )
    .map((s) => new Range(s.row, s.col, s.rowCount, s.colCount));
}
