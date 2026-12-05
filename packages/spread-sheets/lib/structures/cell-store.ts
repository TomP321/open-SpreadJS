import { ValueGrid } from './value-grid.ts';
import { SparseGrid } from './sparse-grid.ts';
import { mergeOrdered } from './merge-ordered.ts';

/** Plain numeric cells have no cell object. Metadata is materialized only for mutations. */
/** Allocation-free stand-in for `Object.keys(cell).length === 1` (cell records are plain). */
function singleValueKey(cell: object): boolean {
  for (const key in cell) {
    if (key !== 'value') return false;
  }
  return true;
}
export class CellStore<T extends { value?: unknown }> {
  private numeric = new ValueGrid();
  private metadata = new SparseGrid<T>();
  getValue(row: number, col: number): unknown {
    return this.numeric.get(row, col) ?? this.metadata.get(row, col)?.value;
  }
  peek(row: number, col: number): T | undefined {
    return this.metadata.get(row, col);
  }
  has(row: number, col: number): boolean {
    return this.metadata.has(row, col) || this.numeric.has(row, col);
  }
  get size(): number {
    return this.numeric.size + this.metadata.size;
  }
  setValue(row: number, col: number, value: unknown): void {
    const meta = this.metadata.get(row, col);
    if (typeof value === 'number' && !meta) this.numeric.set(row, col, value);
    else {
      this.numeric.delete(row, col);
      if (meta) {
        if (value == null) delete meta.value;
        else meta.value = value;
      }
      // A value-only record is the sparse store's minimal representation of T.
      else if (value != null) this.metadata.set(row, col, { value } as T);
    }
  }
  get(row: number, col: number): T | undefined {
    let cell = this.metadata.get(row, col);
    if (this.numeric.has(row, col)) {
      // Numeric cells materialize only the value field of the generic cell record.
      cell = { value: this.numeric.get(row, col) } as T;
      this.numeric.delete(row, col);
      this.metadata.set(row, col, cell);
    }
    return cell;
  }
  set(row: number, col: number, cell: T | undefined): void {
    this.numeric.delete(row, col);
    if (cell && typeof cell.value === 'number' && singleValueKey(cell)) {
      this.metadata.set(row, col, undefined);
      this.numeric.set(row, col, cell.value);
    } else this.metadata.set(row, col, cell);
  }
  /**
   * TASK 145: load-path write. `Worksheet.fromJSON` restores onto freshly cleared area stores
   * (the same loop never writes a cell twice), so `set`'s pre-delete scan of the numeric grid is
   * pure overhead there — measured on a 1M-cell import. Behaviour equals `set` under the
   * empty-store precondition.
   */
  setFresh(row: number, col: number, cell: T | undefined): void {
    if (cell && typeof cell.value === 'number' && singleValueKey(cell))
      this.numeric.set(row, col, cell.value);
    else this.metadata.set(row, col, cell);
  }
  *entries(): IterableIterator<[number, number, T]> {
    // The packed stream materializes value-only records without extra metadata.
    for (const [row, col, value] of this.numeric.entries())
      yield [row, col, { value } as T];
    yield* this.metadata.entries();
  }
  /**
   * TASK 145: raw streams for the serialization cell loops — `entries()` wraps every plain
   * numeric cell in a fresh `{ value }` object (≈ 1M allocations per big export) before the
   * consumer rebuilds the cell node from it; these hand out the stored values directly.
   * The stream order equals `entries()` (numeric primary pages, numeric overflow, metadata).
   */
  forEachNumericValue(
    onEntry: (row: number, col: number, value: number) => void,
  ): void {
    // Only numbers are written to this grid by setValue, set and setFresh.
    this.numeric.forEach((row, col, value) =>
      onEntry(row, col, value as number),
    );
  }
  forEachCell(onEntry: (row: number, col: number, cell: T) => void): void {
    this.metadata.forEach(onEntry);
  }
  /** Ordered (row, col) traversal across the numeric and metadata stores. */
  *orderedEntries(reverse = false): IterableIterator<[number, number, T]> {
    const sign = reverse ? -1 : 1;
    yield* mergeOrdered<T, T>(
      this.numericStream(reverse),
      this.metadata.orderedEntries(reverse),
      sign,
    );
  }
  private *numericStream(
    reverse: boolean,
  ): IterableIterator<[number, number, T]> {
    // As in entries(), plain numeric cells have only the value field of T.
    for (const [row, col, value] of this.numeric.orderedEntries(reverse))
      yield [row, col, { value } as T];
  }
  clear(): void {
    this.numeric.clear();
    this.metadata.clear();
  }
  shift(
    axis: 'row' | 'col',
    index: number,
    count: number,
    remove: boolean,
    crossStart = Number.NEGATIVE_INFINITY,
    crossEnd = Number.POSITIVE_INFINITY,
  ): void {
    this.numeric.shift(axis, index, count, remove, crossStart, crossEnd);
    this.metadata.shift(axis, index, count, remove, crossStart, crossEnd);
  }
}
