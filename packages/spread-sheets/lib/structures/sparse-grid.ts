import { SparseRow } from './sparse-row.ts';
import { shiftGrid } from './shift-grid.ts';

/** Row chunks keep an empty million-row worksheet constant in size. */
export class SparseGrid<T> {
  private chunks = new Map<number, Map<number, SparseRow<T>>>();
  get(row: number, col: number): T | undefined {
    return this.chunks
      .get(Math.floor(row / 256))
      ?.get(row)
      ?.get(col);
  }
  has(row: number, col: number): boolean {
    return this.get(row, col) !== undefined;
  }
  set(row: number, col: number, value: T | undefined): void {
    const chunkIndex = Math.floor(row / 256);
    let chunk = this.chunks.get(chunkIndex),
      cells = chunk?.get(row);
    if (value === undefined) {
      cells?.set(col, undefined);
      if (!cells?.size) chunk?.delete(row);
      if (!chunk?.size) this.chunks.delete(chunkIndex);
      return;
    }
    if (!chunk) this.chunks.set(chunkIndex, (chunk = new Map()));
    if (!cells) chunk.set(row, (cells = new SparseRow()));
    cells.set(col, value);
  }
  *entries(): IterableIterator<[number, number, T]> {
    for (const chunk of this.chunks.values())
      for (const [row, cells] of chunk)
        for (const [col, value] of cells.ascending()) yield [row, col, value];
  }
  /**
   * TASK 145: allocation-free `entries()` traversal (same stream, no per-entry tuple, no
   * per-row array snapshot). For consumers that only READ the grid (the serialization cell
   * loops); unlike `entries()` the caller must not mutate the grid mid-iteration.
   */
  forEach(onEntry: (row: number, col: number, value: T) => void): void {
    for (const chunk of this.chunks.values())
      for (const [row, cells] of chunk) {
        const cols = cells.cols,
          vals = cells.vals;
        for (let i = 0; i < cols.length; i++) onEntry(row, cols[i]!, vals[i]!);
      }
  }
  /**
   * Like `entries()` but in ascending (row, col) order, or descending with
   * `reverse`. Columns are stored sorted, so only chunk and row keys may need
   * sorting; ordered writes (setArray) hit the cheap monotonicity check.
   */
  *orderedEntries(reverse = false): IterableIterator<[number, number, T]> {
    const sign = reverse ? -1 : 1;
    const chunkKeys = [...this.chunks.keys()].sort((a, b) => sign * (a - b));
    for (const chunkKey of chunkKeys) {
      const chunk = this.chunks.get(chunkKey);
      if (!chunk) continue;
      const rowKeys = [...chunk.keys()];
      for (let i = 1; i < rowKeys.length; i++)
        if ((rowKeys[i]! - rowKeys[i - 1]!) * sign <= 0) {
          rowKeys.sort((a, b) => sign * (a - b));
          break;
        }
      for (const row of rowKeys) {
        const cells = chunk.get(row);
        if (!cells) continue;
        for (const [col, value] of reverse
          ? cells.descending()
          : cells.ascending())
          yield [row, col, value];
      }
    }
  }
  clear(): void {
    this.chunks.clear();
  }
  get size(): number {
    let count = 0;
    for (const chunk of this.chunks.values())
      for (const row of chunk.values()) count += row.size;
    return count;
  }
  shift(
    axis: 'row' | 'col',
    index: number,
    count: number,
    remove: boolean,
    crossStart = Number.NEGATIVE_INFINITY,
    crossEnd = Number.POSITIVE_INFINITY,
  ): void {
    shiftGrid(this, axis, index, count, remove, crossStart, crossEnd);
  }
}
