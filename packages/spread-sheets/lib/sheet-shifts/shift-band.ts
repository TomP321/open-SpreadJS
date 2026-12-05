import type { Worksheet } from '../worksheet.ts';
import { coordinate, count } from '../sheet-common.ts';
import { Range } from '../primitives.ts';

export function shiftAxisBand(
  sheet: Worksheet,
  axis: 'row' | 'col',
  index: number,
  amount: number,
  crossStart: number,
  crossEnd: number,
  remove: boolean,
): void {
  coordinate(index);
  count(amount);
  if (!amount) return;
  if (crossEnd < crossStart) return;
  for (const [, data] of sheet.areas) {
    data.cells.shift(axis, index, amount, remove, crossStart, crossEnd);
    data.spans = data.spans.flatMap((span) => {
      const crossSize = axis === 'row' ? span.colCount : span.rowCount;
      const crossStartOfSpan = axis === 'row' ? span.col : span.row;
      if (
        crossStartOfSpan < crossStart ||
        crossStartOfSpan + crossSize - 1 > crossEnd
      )
        return [span];
      const start = axis === 'row' ? span.row : span.col;
      const size = axis === 'row' ? span.rowCount : span.colCount;
      let nextStart = start,
        nextSize = size;
      if (remove) {
        const end = start + size,
          removed = Math.max(
            0,
            Math.min(end, index + amount) - Math.max(start, index),
          );
        nextSize -= removed;
        if (start >= index + amount) nextStart = start - amount;
        else if (start >= index) nextStart = index;
      } else if (index <= start) nextStart += amount;
      else if (index < start + size) nextSize += amount;
      if (nextSize <= 0) return [];
      return [
        new Range(
          axis === 'row' ? nextStart : span.row,
          axis === 'col' ? nextStart : span.col,
          axis === 'row' ? nextSize : span.rowCount,
          axis === 'col' ? nextSize : span.colCount,
        ),
      ];
    });
  }
  if (axis === 'row')
    sheet.comments._shift('row', index, amount, remove, crossStart, crossEnd);
  else
    sheet.comments._shift('col', index, amount, remove, crossStart, crossEnd);
  if (sheet.calcEngine)
    sheet.calcEngine.adjustStructure?.(
      sheet,
      axis,
      index,
      amount,
      remove,
      crossStart,
      crossEnd,
    );
  sheet._view()?.schedule();
}
