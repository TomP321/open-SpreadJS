interface ShiftGrid<T> {
  entries(): IterableIterator<[number, number, T]>;
  clear(): void;
  set(row: number, col: number, value: T): void;
}

export function shiftGrid<T>(grid: ShiftGrid<T>, axis: 'row' | 'col', index: number, count: number, remove: boolean, crossStart: number, crossEnd: number): void {
  const entries = [...grid.entries()];
  grid.clear();
  for (const [r, c, value] of entries) {
    const old = axis === 'row' ? r : c;
    const cross = axis === 'row' ? c : r;
    if (cross < crossStart || cross > crossEnd) {
      grid.set(r, c, value);
      continue;
    }
    if (remove && old >= index && old < index + count) continue;
    const next = old >= index + (remove ? count : 0) ? old + (remove ? -count : count) : old;
    grid.set(axis === 'row' ? next : r, axis === 'col' ? next : c, value);
  }
}
