interface ShiftGrid<T> {
  entries(): IterableIterator<[number, number, T]>;
  clear(): void;
  set(row: number, col: number, value: T): void;
}

export function shiftGrid<T>(
  grid: ShiftGrid<T>,
  axis: 'row' | 'col',
  index: number,
  count: number,
  remove: boolean,
  crossStart: number,
  crossEnd: number,
): void {
  const entries = [...grid.entries()];
  grid.clear();
  for (const [r, c, value] of entries) {
    const oldIndex = axis === 'row' ? r : c;
    const crossIndex = axis === 'row' ? c : r;
    if (crossIndex < crossStart || crossIndex > crossEnd) {
      grid.set(r, c, value);
      continue;
    }
    if (remove && oldIndex >= index && oldIndex < index + count) continue;
    let nextIndex = oldIndex;
    if (oldIndex >= index + (remove ? count : 0))
      nextIndex += remove ? -count : count;
    grid.set(
      axis === 'row' ? nextIndex : r,
      axis === 'col' ? nextIndex : c,
      value,
    );
  }
}
