import type { InteractionState } from './interaction-state.ts';
export const interactionPageStepMethods = {
  /**
   * TASK 106: how many rows a PageUp/PageDown jumps. The trial jumps a WHOLE page — the number of
   * rows that fully fit in the scrolling viewport (measured at four window heights: 27 at 551 px
   * of row area, 15 at 311 px, 22 at 451 px, 37 at 751 px, all with 20 px rows, i.e. floor of
   * area/rowHeight; ours used `view.rows.length - 2`, one row short at every height). Counting
   * from the pane extent instead of the visible slots also keeps the jump a full page when the
   * sheet is scrolled so far that the bottom rows run out (trial: PageDown from top 189 of a
   * 200-row sheet still moves the viewport 27 rows).
   * TASK 138 (`.probe/t138/probe5.cjs`, Windows, re-measured row by row): the page is counted in
   * VISIBLE rows but travelled in ROW INDICES — with row 14 hidden, PageDown from top 0 jumps the
   * viewport 28 rows (27 that fit + the hidden one) while from top 28 (no hidden row in the page)
   * it jumps 27. The partially visible row at the bottom is NOT part of the page: the round-1
   * "ceil" reading was this hidden row in disguise (`n-page-down`), which is why it seemed to add
   * one. PageUp travels the same page but moves the ACTIVE cell by the visible count only (probe:
   * from top/active 40 the viewport lands on 12 while the active cell lands on 13).
   */
  pageStep(top: number): { visible: number; index: number } {
    const s = this.view.sheet!;
    const axis = s._rowLayout();
    const frozen = s.frozenRowCount();
    const first = Math.max(top, frozen),
      last = axis.count - s.frozenTrailingRowCount();
    const extent = this.view.visibleExtent(true);
    let used = 0,
      visible = 0,
      index = 0;
    for (let i = first; i < last || used < extent; i++) {
      // Past the sheet's last row the viewport keeps scrolling through blank rows, so the page
      // capacity is still the extent (probe5: top 90 of a 100-row sheet still travels 27).
      const size = i < last ? axis.getSize(i) : s.getDefaultRowHeight();
      if (size) {
        if (used + size > extent) break;
        used += size;
        visible++;
      }
      index++; // a hidden row costs no pixels, but the jump still crosses its index
      if (
        i >
        last + Math.ceil(extent / Math.max(1, s.getDefaultRowHeight())) + 2
      )
        break;
    }
    if (frozen > 0) {
      // With frozen rows the trial still jumps a whole sheet page: measured 26 rows for 1, 5 and
      // 10 frozen rows on the same 551 px row area — the rows that fully fit, minus one. TASK 138
      // `n-frz-page-down` adds the case with a HIDDEN row inside the page: the trial still moves
      // 26 (the visible count), i.e. the hidden-row index correction belongs to the unfrozen page
      // only.
      const step = Math.max(1, visible + frozen - 1);
      return { visible: step, index: step };
    }
    return { visible: Math.max(1, visible), index: Math.max(1, index) };
  },
  /** TASK 138: how many ROW INDICES a page of `want` visible rows covers going UP from `top`. */
  pageBack(top: number, want: number): number {
    const s = this.view.sheet!;
    const axis = s._rowLayout();
    const frozen = s.frozenRowCount();
    let seen = 0,
      row = top;
    while (row > frozen) {
      row--;
      if (axis.getSize(row)) seen++;
      if (seen >= want) break;
    }
    return top - row;
  },
} satisfies ThisType<InteractionState>;
