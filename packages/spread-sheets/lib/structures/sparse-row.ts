/**
 * Row store backing a SparseGrid row (TASK 79): two parallel arrays kept sorted by
 * column. A `Map<number, T>` per row costs ~1.1 KiB for a 20-column row (bucket table +
 * entry records); the parallel arrays cost ~200 B for the same row and stay
 * binary-search fast, which is what the 100k-distinct-styles benchmark measured against
 * the reference product. Iterators snapshot the row so mutation during iteration keeps
 * the previous Map semantics (visited entries survive deletion mid-loop).
 */
export class SparseRow<T> {
  cols: number[] = [];
  vals: (T | undefined)[] = [];
  get size(): number {
    return this.cols.length;
  }
  /** Index of `col`, or `~insertPos` when absent. */
  private find(col: number): number {
    const cols = this.cols;
    let lo = 0,
      hi = cols.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1,
        c = cols[mid]!;
      if (c === col) return mid;
      if (c < col) lo = mid + 1;
      else hi = mid - 1;
    }
    return ~lo;
  }
  get(col: number): T | undefined {
    const i = this.find(col);
    return i < 0 ? undefined : this.vals[i];
  }
  has(col: number): boolean {
    return this.find(col) >= 0;
  }
  set(col: number, value: T | undefined): void {
    const i = this.find(col);
    if (i >= 0) {
      if (value === undefined) {
        this.cols.splice(i, 1);
        this.vals.splice(i, 1);
      } else this.vals[i] = value;
      return;
    }
    if (value === undefined) return;
    const at = ~i;
    this.cols.splice(at, 0, col);
    this.vals.splice(at, 0, value);
  }
  /** [col, value] pairs in ascending column order (row copy: safe under mutation). */
  *ascending(): IterableIterator<[number, T]> {
    const cols = this.cols.slice() as number[],
      vals = this.vals.slice() as T[];
    for (let i = 0; i < cols.length; i++) yield [cols[i]!, vals[i]!];
  }
  /** [col, value] pairs in descending column order (row copy, see `ascending`). */
  *descending(): IterableIterator<[number, T]> {
    const cols = this.cols.slice() as number[],
      vals = this.vals.slice() as T[];
    for (let i = cols.length - 1; i >= 0; i--) yield [cols[i]!, vals[i]!];
  }
}
