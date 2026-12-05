import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';

export function shiftAreaStorage(
  sheet: Worksheet,
  axis: 'row' | 'col',
  index: number,
  amount: number,
  remove: boolean,
  layout: ReturnType<Worksheet['_rowLayout']>,
): void {
  const translate = (position: number) => {
    if (remove && position >= index && position < index + amount) return -1;
    if (position >= index + (remove ? amount : 0))
      return position + (remove ? -amount : amount);
    return position;
  };
  for (const [id, data] of sheet.areas) {
    if (
      (axis === 'row' ? sheet._rowLayout(id) : sheet._columnLayout(id)) !==
      layout
    )
      continue;
    data.cells.shift(axis, index, amount, remove);
    const styles = axis === 'row' ? data.rowStyles : data.colStyles;
    // The const assertion keeps each translated style entry a key/value tuple for Map construction.
    const next = new Map(
      [...styles]
        .map(([i, s]) => [translate(i), s] as const)
        .filter(([i]) => i >= 0),
    );
    if (axis === 'row') data.rowStyles = next;
    else data.colStyles = next;
    data.spans = data.spans.flatMap((span) => {
      const start = axis === 'row' ? span.row : span.col,
        size = axis === 'row' ? span.rowCount : span.colCount;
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
  // The const assertion below preserves key/value tuple inference for the sparse metadata map.
  const meta = sheet.metadata.get(layout);
  if (meta)
    sheet.metadata.set(
      layout,
      new Map(
        [...meta]
          .map(([i, v]) => [translate(i), v] as const)
          .filter(([i]) => i >= 0),
      ),
    );
  layout.shift(index, amount, remove);
}
