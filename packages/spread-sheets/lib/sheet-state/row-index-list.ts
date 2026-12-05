/**
 * Row index set kept as merged intervals, so a million-row structural change
 * stays cheap (`getDeletedRows`/`getInsertRows` only expand when asked).
 */
export class RowIndexList {
  private spans: { start: number; end: number }[] = [];
  /** Expanded row indices, ascending: what the trial reports, one entry per row. */
  get values(): number[] {
    const rows: number[] = [];
    for (const span of this.spans)
      for (let row = span.start; row < span.end; row++) rows.push(row);
    return rows;
  }
  add(start: number, count: number): void {
    if (count <= 0) return;
    this.spans.push({ start, end: start + count });
    this.merge();
  }
  /** Mirrors the trial: entries inside the removed band leave, the rest shift up. */
  remove(start: number, count: number): void {
    if (count <= 0) return;
    const end = start + count;
    const next: { start: number; end: number }[] = [];
    for (const span of this.spans) {
      if (span.end <= start) next.push(span);
      else if (span.start >= end)
        next.push({ start: span.start - count, end: span.end - count });
      else {
        if (span.start < start) next.push({ start: span.start, end: start });
        if (span.end > end)
          next.push({ start: start, end: start + (span.end - end) });
      }
    }
    this.spans = next;
    this.merge();
  }
  clear(): void {
    this.spans = [];
  }
  private merge(): void {
    this.spans.sort((a, b) => a.start - b.start);
    const merged: { start: number; end: number }[] = [];
    for (const span of this.spans) {
      const last = merged.at(-1);
      if (last && span.start <= last.end)
        last.end = Math.max(last.end, span.end);
      else merged.push(span);
    }
    this.spans = merged;
  }
}
