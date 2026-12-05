import { ltext } from '../localization.ts';
import {
  columnLabel,
  element,
  type ScrollControl,
} from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function scrollControl(
  renderer: WorkbookRenderer,
  vertical: boolean,
): ScrollControl {
  const root = element(
    'div',
    `gc-scroll-container ${vertical ? 'gc-vertical-scrollbar' : 'gc-horizontal-scrollbar'}`,
    renderer.root,
  );
  const track = element('div', 'gc-scrollbar-wrapper', root);
  const handle = element('div', 'gc-scroll-handle gc-scroll-bar', track);
  // Preserve the string/number tuple positions for destructuring.
  for (const [direction, increment] of [
    [vertical ? 'Up' : 'Left', -1],
    [vertical ? 'Down' : 'Right', 1],
  ] as const) {
    const arrow = element(
      'div',
      `gc-scroll-arrow gc-scroll-arrow${direction}`,
      root,
    );
    // TASK 90 C: one arrow click moves exactly one row/column, whatever its size is. The trial
    // measured renderer on a sheet with a 110px first column (`.probe/t90/hbar-r1.json`): its first
    // Right click already lands on column 1, ours scrolled `defaults.colWidth` (62px) and the
    // half-scrolled column kept the reported origin at 0 — the arrow looked dead on the first
    // click. `scrollItems` snaps the offset to the item boundary, like the trial.
    arrow.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      renderer.scrollItems(vertical, increment);
    });
  }
  handle.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    /* TASK 90 C: the drag must follow the pointer wherever it goes, not only while it stays
     * inside the 15px bar band (the user's pointer drifts sideways while the button is held).
     * The trial/Excel capture the drag at the document level until the button is released —
     * including releases outside the window — and scroll live on every move event. */
    const start = vertical ? event.clientY : event.clientX,
      old = vertical ? renderer.scrollY : renderer.scrollX;
    let captured = false;
    try {
      handle.setPointerCapture(event.pointerId);
      captured = true;
    } catch {
      captured = false;
    }
    const move = (e: PointerEvent) => {
      /* TASK 90 C round 2-4 (`.probe/t90/scroll2-r5-snap.json`, `hfit-r3.json`): the trial maps
       * the pointer's travelled pixels onto the scrollable ITEM-INDEX range — relative item =
       * `round(deltaPx * (lastItem - frozenLead) / (trackLen - thumbLen))` whole items — and
       * lands that whole item at the pane origin. Measured trial trails: `22/40/59/77/96` rows
       * (frozen 3, 20px steps), `19/38/57/76/95` rows (plain, 20px steps), `2/5/7/9` cols
       * (plain h, 30px steps) and `4/6/8/10` cols (frozen 2, 30px steps), identical at zoom 1
       * and 1.5 — the item mapping is zoom-invariant, which is why both zooms give the same
       * rows. Two details matter: the travel uses the DOM rects (`offsetHeight/offsetWidth` —
       * the handle's 1px border must not shrink it the way `clientHeight` did: 213 vs the
       * trial's 211, ours lagged a row per step), and the rounding is in ITEM COUNTS, not to
       * the nearest pixel boundary: the boundary snap (round 3) reproduced the uniform-row
       * trails but broke the non-uniform horizontal one (trial `2/5/7/9`, ours `2/4/6/9`). */
      const s = renderer.sheet!;
      const axis = vertical ? s._rowLayout() : s._columnLayout();
      const lead = vertical ? s.frozenRowCount() : s.frozenColumnCount();
      const travel = Math.max(
        1,
        vertical
          ? track.offsetHeight - handle.offsetHeight
          : track.offsetWidth - handle.offsetWidth,
      );
      const startItem = axis.indexAtOffset(axis.prefixSum(lead) + old);
      const maxItem = axis.indexAtOffset(
        axis.prefixSum(lead) + renderer.maxScroll(vertical),
      );
      const deltaPx = (vertical ? e.clientY : e.clientX) - start;
      const item = Math.max(
        lead,
        Math.min(
          maxItem,
          startItem + Math.round((deltaPx * (maxItem - lead)) / travel),
        ),
      );
      const target = axis.prefixSum(item) - axis.prefixSum(lead);
      renderer.setScroll(
        vertical ? renderer.scrollX : target,
        vertical ? target : renderer.scrollY,
      );
      if (renderer.workbook.options.showScrollTip)
        handle.title = vertical
          ? ltext(
              'status.rowTip',
              'Row: {0}',
              (renderer.rows[0]?.index ?? 0) + 1,
            )
          : ltext(
              'status.columnTip',
              'Column: {0}',
              columnLabel(renderer.cols[0]?.index ?? 0),
            );
    };
    const stop = (): void => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', stop);
      document.removeEventListener('pointercancel', stop);
      if (captured) {
        try {
          handle.releasePointerCapture(event.pointerId);
        } catch {
          /* already released */
        }
      }
    };
    /* Document-level listeners catch every move/release regardless of what element the pointer
     * ends up over; the capture above routes the events to the handle (they still bubble here). */
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', stop);
    document.addEventListener('pointercancel', stop);
  });
  track.addEventListener('pointerdown', (e) => {
    if (e.target === handle) return;
    const r = handle.getBoundingClientRect();
    const beforeHandle = vertical ? e.clientY < r.top : e.clientX < r.left;
    const direction = beforeHandle ? -1 : 1;
    /* TASK 90 C round 4 (trial track click from row 3 lands on row 11 with a 171px scroll pane,
     * ours used the full viewport 231px -> row 14): the trial pages by the scrollable pane's
     * extent, the same quantity the thumb sizing uses — frozen/trailing blocks excluded. */
    const page = renderer.visibleExtent(vertical);
    renderer.scroll(
      vertical ? direction * page : 0,
      vertical ? 0 : direction * page,
    );
  });
  return { root, track, handle };
}
