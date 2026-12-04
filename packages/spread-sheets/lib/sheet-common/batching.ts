export class Batching {
  constructor(
    private suspended: () => boolean = () => false,
    private onDirty?: (layout: boolean) => void,
  ) {}
  paint = 0;
  calc = 0;
  /**
   * Set while the calc service is suspended once more value-change
   * notifications than `CALC_QUEUE_BULK_THRESHOLD` have arrived: the flush
   * then recomputes every registered formula (a superset of the dependents of
   * all dropped cells) instead of walking the reverse edges per cell.
   */
  calcBulk = false;
  calcBulkCount = 0;
  dirty = false;
  layoutDirty = false;
  onInvalidate?: (layout: boolean) => void;
  invalidate(layout = false): void {
    this.dirty = true;
    this.layoutDirty ||= layout;
    this.onDirty?.(layout);
    if (!this.paint && !this.suspended()) this.flush();
  }
  flush(): void {
    if (!this.dirty || this.paint || this.suspended()) return;
    const layout = this.layoutDirty;
    this.dirty = false;
    this.layoutDirty = false;
    this.onInvalidate?.(layout);
  }
}
