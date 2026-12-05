import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';

export function sortSource(
  sheet: Worksheet,
  range: Range,
  byRows: boolean,
  order: number[],
): void {
  // TASK 132 (trial `t132-f1`/`t132-g3`): sorting a sheet-bound array reorders the
  // source records themselves — the grid follows because bound values are virtual.
  if (byRows && Array.isArray(sheet.source) && sheet.boundColumns.size) {
    const start = Math.max(0, range.row);
    const end = Math.min(sheet.source.length, range.row + range.rowCount);
    if (end > start) {
      const slice = sheet.source.slice(start, end);
      const moved = order.filter((position) => range.row + position < end);
      sheet.source.splice(
        start,
        end - start,
        ...moved.map((position) => slice[position - (range.row - start)]),
      );
    }
  }
}
