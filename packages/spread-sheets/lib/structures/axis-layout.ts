import {
  axisState,
  resizeAxis,
  resetAxis,
  shiftAxis,
  axisEntries,
} from './axis-state.ts';

/** Sparse Fenwick tree of deviations from a uniform size, including hidden items. */
export class AxisLayout {
  private tree = new Map<number, number>();
  private sizes = new Map<number, number>();
  private hidden = new Set<number>();
  /** Indices explicitly shown (serialised as `visible: true`); see `setVisible`. */
  private shown = new Set<number>();
  /** Indices hidden by a row filter (serialised with `isFilter: true`); see `markFilterHidden`. */
  private filterHidden = new Set<number>();
  constructor(
    public count: number,
    private baseSize: number,
  ) {}
  get defaultSize(): number {
    return this.baseSize;
  }
  set defaultSize(value: number) {
    this.baseSize = value;
    this.rebuild();
  }
  getSize(index: number): number {
    return this.hidden.has(index)
      ? 0
      : (this.sizes.get(index) ?? this.baseSize);
  }
  getStoredSize(index: number): number | undefined {
    return this.sizes.get(index);
  }
  isVisible(index: number): boolean {
    return !this.hidden.has(index);
  }
  setSize(index: number, size: number): void {
    const old = this.getSize(index);
    this.sizes.set(index, size);
    this.update(index, this.getSize(index) - old);
  }
  /**
   * TASK 139 (`resizeRow`/`autoFitRow` undo probes: the trial leaves NO materialised
   * `rows/columns` record when an undo restores the default size): drop the explicit size
   * so the index falls back to the default and is no longer serialised.
   */
  clearSize(index: number): void {
    if (!this.sizes.has(index)) return;
    const old = this.getSize(index);
    this.sizes.delete(index);
    this.update(index, this.getSize(index) - old);
  }
  /**
   * TASK 75 (Unhide Rows/Cols probes): an explicit show keeps a materialised
   * `visible: true` record in the sheet JSON, so the axis also tracks the rows/columns
   * somebody *showed*. `record:false` is the internal path (outline collapse/expand),
   * which the trial does not serialise at all.
   */
  setVisible(index: number, visible: boolean, record = true): void {
    const old = this.getSize(index);
    if (visible) {
      this.hidden.delete(index);
      if (record) this.shown.add(index);
    } else {
      this.hidden.add(index);
      this.shown.delete(index);
    }
    this.update(index, this.getSize(index) - old);
  }
  /**
   * Drops the materialised `visible: true` record of an index without touching the layout.
   * TASK 75 (`clearFilter` probe): the trial restores filtered-out rows silently, so no
   * `rows: [{visible: true}]` entry survives clearing a filter.
   */
  unrecordVisible(index: number): void {
    this.shown.delete(index);
  }
  /**
   * TASK 139 (battery `g1.filter_api`, official `rows: [{visible:false, isFilter:true}]`): rows
   * hidden by a row filter carry an extra `isFilter` marker in the serialised record; a filter
   * restore drops it. Outline collapse hiding goes through `setVisible(record:false)` and never
   * marks it.
   */
  markFilterHidden(index: number): void {
    this.filterHidden.add(index);
  }
  clearFilterHidden(index: number): void {
    this.filterHidden.delete(index);
  }
  resize(count: number): void {
    resizeAxis.call(axisState(this), count);
  }
  reset(start: number, count: number): void {
    resetAxis.call(axisState(this), start, count);
  }
  private update(index: number, delta: number): void {
    for (let i = index + 1; i <= this.count; i += i & -i) {
      const value = (this.tree.get(i) ?? 0) + delta;
      if (value) this.tree.set(i, value);
      else this.tree.delete(i);
    }
  }
  private rebuild(): void {
    this.tree.clear();
    for (const i of new Set([...this.sizes.keys(), ...this.hidden]))
      this.update(i, this.getSize(i) - this.baseSize);
  }
  /** Sum of sizes in [0, end). */
  prefixSum(end: number): number {
    end = Math.max(0, Math.min(this.count, end));
    let total = end * this.baseSize;
    for (let i = end; i > 0; i -= i & -i) total += this.tree.get(i) ?? 0;
    return total;
  }
  sum(start: number, count: number): number {
    return this.prefixSum(start + count) - this.prefixSum(start);
  }
  /** First visible item whose right/bottom edge exceeds offset; count beyond the end. */
  indexAtOffset(offset: number): number {
    if (offset < 0) return 0;
    let index = 0,
      prefix = 0,
      bit = 1;
    while (bit * 2 <= this.count) bit *= 2;
    for (; bit; bit = Math.floor(bit / 2)) {
      const next = index + bit;
      if (next <= this.count) {
        const size =
          (next & -next) * this.baseSize + (this.tree.get(next) ?? 0);
        if (prefix + size <= offset) {
          index = next;
          prefix += size;
        }
      }
    }
    return index;
  }
  shift(index: number, count: number, remove: boolean): void {
    shiftAxis.call(axisState(this), index, count, remove);
  }
  *entries(): IterableIterator<
    [number, { size?: number; visible?: boolean; isFilter?: boolean }]
  > {
    yield* axisEntries.call(axisState(this));
  }
}
