import type { InteractionState } from './interaction-state.ts';
export const interactionResizeHitMethods = {
  resizeHit(
    event: MouseEvent,
  ): { row: boolean; index: number; pixel: number } | undefined {
    if (!this.view.workbook.options.allowUserResize) return;
    const { x, y } = this.point(event),
      s = this.view.sheet!;
    // TASK 156 item 7 (`.probe/t157/find8.mjs`, both sides): when two boundary zones overlap
    // (a row/column THINNER than the 10px zone), the trial grabs the CLOSEST boundary — at the
    // exact bottom pixel of a 4px row it auto-fits that row, while a first-match scan would pick
    // the previous (wider) row's bottom border, which also reaches 4.5px up into the thin row.
    const nearest = <
      T extends { index: number; position: number; size: number },
    >(
      slots: Iterable<T>,
      at: number,
      resizable: (index: number) => boolean,
    ): T | undefined => {
      let best: T | undefined;
      let bestDist = 4.5;
      for (const slot of slots) {
        const dist = Math.abs(at - slot.position - slot.size + 0.5);
        if (dist <= bestDist && resizable(slot.index)) {
          best = slot;
          bestDist = dist;
        }
      }
      return best;
    };
    if (y < this.view.headerHeight && x >= this.view.headerWidth) {
      // TASK 123 (grab-zone probe): the trial's column-header resize zone spans 10 CSS px around
      // the painted grid-line centre (boundary pixel e = colEnd−1 → centre e+0.5, ±4.5), and it
      // is identical at dpr 1 / 1.25 / 2 — a CSS-space rule, not device. Ours used ±3 around e.
      const col = nearest(this.view.cols, x, (i) => s.getColumnResizable(i));
      if (col) return { row: false, index: col.index, pixel: x };
    }
    if (x < this.view.headerWidth && y >= this.view.headerHeight) {
      const row = nearest(this.view.rows, y, (i) => s.getRowResizable(i));
      if (row) return { row: true, index: row.index, pixel: y };
    }
  },
} satisfies ThisType<InteractionState>;
