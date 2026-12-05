import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionTouchPinchMethods = {
  /* ------------------------------------------------------------------ TASK 131 ---
   * Touch/pen gestures measured against the official trial in the same harness
   * (`.probe/t131/`, Playwright hasTouch + CDP Input.dispatchTouchEvent, page
   * apps/compare/touch-probe.html, plain sheet and Designer, `?platform=win`):
   *  - one finger pans the sheet 1:1 and never touches the selection; a fast fling keeps a
   *    short kinetic run-out (~4 rows / ~2 columns for a 440px fling at ~2.7px/ms);
   *  - a tap selects on RELEASE (nothing changes on DOWN): CellClick first, then SelectionChanged;
   *  - pinch zooms continuously, zoom = zoomAtPinchStart × (distance / baseDistance), clamped
   *    to 0.5..4, firing ViewZooming/ViewZoomed with the un-rounded factor; two fingers moving
   *    in parallel (constant distance) do nothing at all;
   *  - the trial shows NO touch selection grippers — nothing appears at the selection corners
   *    after a touch tap (`touch-probe.html` DOM scan, `.probe/t131/dbg3`), so we show none;
   *  - pen input behaves exactly like the mouse (pen tap selects on pointerdown, pen
   *    double-click edits — `.probe/t131/dbg3` `PEN tap`/`PEN double` on both sides);
   *  - long press opens the touch toolstrip (threshold and geometry: TASK item 2, `touch.ts`).
   */
  /** Pinch (two touch fingers) starts a ratio-based zoom session (trial curve `.probe/t131/dbg4`). */
  beginPinch(): void {
    const pts = [...this.touchPointers.values()];
    if (pts.length < 2) return;
    this.cancelTouchPress();
    this.touch = undefined;
    this.touchTap = undefined;
    this.drag = undefined;
    this.stopInertia();
    this.touchVelocity = undefined;
    this.pinch = {
      distance: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
      zoom: this.view.sheet!.zoom(),
    };
  },
  pinchMove(): void {
    if (!this.pinch || this.touchPointers.size < 2 || this.pinch.distance <= 0)
      return;
    const pts = [...this.touchPointers.values()];
    const s = this.view.sheet!;
    if (!this.view.workbook.options.allowUserZoom) return;
    const distance = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const oldZoomFactor = s.zoom();
    const newZoomFactor = Math.max(
      0.5,
      Math.min(4, this.pinch.zoom * (distance / this.pinch.distance)),
    );
    if (newZoomFactor !== oldZoomFactor) {
      const info = { sheet: s, oldZoomFactor, newZoomFactor, cancel: false };
      s._emit(Events.ViewZooming, info);
      if (!info.cancel) {
        s._setZoomFactor(newZoomFactor);
        s._emit(Events.ViewZoomed, info);
      }
    }
  },
} satisfies ThisType<InteractionState>;
