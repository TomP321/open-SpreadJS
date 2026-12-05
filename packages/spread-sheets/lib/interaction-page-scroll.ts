import type { InteractionState } from './interaction-state.ts';
export const interactionPageScrollMethods = {
  /**
   * TASK 106: PageUp/PageDown like the trial: the active cell jumps `pageStep()` rows AND the
   * viewport scrolls by the same amount, so the active cell keeps its position on screen (ours
   * only made the new cell visible, which left it glued to the bottom edge). A page that does not
   * fully fit at the sheet edge is refused — nothing moves, not even the scroll (measured: with a
   * 27-row page, PageDown from row 189/199 and PageUp from row 10 on a 200-row sheet are no-ops).
   * With Shift the block grows by the same jump (Shift+PageDown from row 10 -> rows 10..37).
   */
  pageScroll(direction: 1 | -1, extend: boolean): void {
    const s = this.view.sheet;
    if (!s) return;
    const last = s.getRowCount() - 1;
    const col = s.getActiveColumnIndex();
    const frozen = s.frozenRowCount();
    const top =
      this.view.rows.find((slot) => slot.index >= frozen)?.index ?? frozen;
    const step = this.pageStep(top);
    if (direction > 0) {
      const row = s.getActiveRowIndex() + step.index;
      if (row > last) return; // measured: PageDown from row 189/199 of a 200-row sheet does nothing
      // TASK 138 (`n-page-down`, Windows): the trial fires PageUp/PageDown as
      // ActiveCellChanged(new) BEFORE LeaveCell(old) — a distinct `page` move order.
      this.selectTo(row, col, extend, false, 'page');
      this.view.showCell(Math.min(last, top + step.index), col, 0, 3);
      return;
    }
    // TASK 138 (`.probe/t138/probe5.cjs`, Windows): the trial refuses PageUp only when the VIEWPORT
    // is at the top AND the page would run past row 0 (top 0 + active 10 does nothing, while top 5
    // + active 5 moves to row 0, and with a whole page under it (active 27) the trial moves even
    // from top 0).
    if (top <= frozen && s.getActiveRowIndex() - step.visible < 0 && !extend)
      return; // measured: PageUp from row 10 at the top does nothing
    // TASK 138 (`s-shift-page-up`, Windows): with Shift the trial moves the selection END to the
    // row the VIEWPORT moves to, clamped at the frozen/first row — so near the top the block
    // grows up to row 0 (focus (20,2) + Shift+PageUp -> rows 0..20) instead of being refused.
    // Up, the active cell only crosses the rows the page really shows: with the last row already
    // inside the viewport the blank rows below it do not count (measured on the trial: from
    // active 199/top 173 PageUp lands on 173 while the viewport still moves a full page to 146,
    // and from active 189/top 189 it lands on 179 = 189 - (199 - 189)). With Shift the trial
    // extends to the row the VIEWPORT moves to (active 100/top 73 -> rows 46..100, i.e. 73 - 27).
    // TASK 138 again: the viewport travels the page in INDICES (hidden rows included) while the
    // active cell crosses only the VISIBLE rows (probe5: top 40 -> viewport 12, active 13).
    const back = this.pageBack(top, step.visible);
    const target = extend
      ? Math.max(frozen, top - back)
      : Math.max(
          frozen,
          s.getActiveRowIndex() - Math.min(step.visible, last - top),
        );
    // TASK 138 (live probe on the trial, PageUp from row 50 of a scrolled sheet): PageUp runs the
    // SAME `page` order as PageDown — `ActiveCellChanged(new)` first, then `LeaveCell` reporting the
    // NEW cell, the selection pair and `EnterCell`.
    this.selectTo(target, col, extend, false, 'page');
    this.view.showCell(Math.max(frozen, top - back), col, 0, 3);
  },
} satisfies ThisType<InteractionState>;
