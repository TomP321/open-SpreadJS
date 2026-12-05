import { ValueGrid } from './value-grid.ts';

export class DirtyGrid {
  private before = new ValueGrid();
  private after = new ValueGrid();
  get size(): number {
    return this.before.size;
  }
  /**
   * The trial keeps the value each change replaced, so a second write to the
   * same cell updates `oldValue` instead of keeping the first one.
   */
  record(row: number, col: number, oldValue: unknown, newValue: unknown): void {
    this.before.set(row, col, oldValue ?? undefined);
    this.after.set(row, col, newValue);
  }
  update(row: number, col: number, value: unknown): void {
    if (this.before.has(row, col)) this.after.set(row, col, value);
  }
  set(row: number, col: number, _value: undefined): void {
    this.before.delete(row, col);
    this.after.delete(row, col);
  }
  *entries() {
    for (const [row, col, oldValue] of this.before.entries())
      // The trial's key order is `row, col, newValue, oldValue` (and it carries
      // no `oldValue` at all when the cell had no previous value).
      // Preserve the inferred readonly tuple type for consumers of the iterator.
      yield [
        row,
        col,
        { row, col, newValue: this.after.get(row, col), oldValue },
      ] as const;
  }
  clear(): void {
    this.before.clear();
    this.after.clear();
  }
  shift(
    axis: 'row' | 'col',
    index: number,
    count: number,
    remove: boolean,
  ): void {
    this.before.shift(axis, index, count, remove);
    this.after.shift(axis, index, count, remove);
  }
}
