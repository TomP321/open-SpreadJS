import type { InteractionState } from './interaction-state.ts';
export const interactionCycleBlockMethods = {
  cycleInBlock(
    r0: number,
    c0: number,
    rn: number,
    cn: number,
    dr: number,
    dc: number,
  ): boolean {
    const s = this.view.sheet!;
    const r1 = r0 + rn - 1,
      c1 = c0 + cn - 1;
    const ar = s.getActiveRowIndex(),
      ac = s.getActiveColumnIndex();
    if (ar < r0 || ar > r1 || ac < c0 || ac > c1) return false;
    let nr = ar,
      nc = ac;
    if (dr) {
      nr = ar + dr;
      if (nr > r1 || nr < r0) {
        nc = ac + dr;
        nr = dr > 0 ? r0 : r1;
      }
      if (nc > c1) nc = c0;
      else if (nc < c0) nc = c1;
    } else {
      nc = ac + dc;
      if (nc > c1 || nc < c0) {
        nr = ar + dc;
        nc = dc > 0 ? c0 : c1;
      }
      if (nr > r1) nr = r0;
      else if (nr < r0) nr = r1;
    }
    // TASK 138 (battery `n-tab-cycle4`/`n-enter-cycle4`, Windows): the block stays selected, so
    // the trial fires no Selection pair at all — only LeaveCell/ActiveCellChanged/EnterCell.
    s._userMoveActiveCell(nr, nc);
    this.anchor = { row: nr, col: nc };
    this.view.showCell(nr, nc);
    return true;
  },
} satisfies ThisType<InteractionState>;
