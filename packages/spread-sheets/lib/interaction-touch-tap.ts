import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionTouchTapMethods = {
  /** Double-tap-to-edit fallback (the touch pipeline never gets a DOM `dblclick`). */
  registerTap(x: number, y: number, time: number): void {
    const now = time || performance.now();
    const prev = this.lastTap;
    this.lastTap = { x, y, time: now };
    if (
      prev &&
      now - prev.time < 350 &&
      Math.abs(x - prev.x) < 24 &&
      Math.abs(y - prev.y) < 24
    ) {
      this.lastTap = undefined;
      if (this.editing) return; // the native dblclick path already opened the editor
      const hit = this.view.hitTest(x, y);
      if (hit && hit.row >= 0 && hit.col >= 0 && hit.sheetArea === 3) {
        const s = this.view.sheet!;
        s._userSetActiveCell(hit.row, hit.col);
        this.startEdit();
        // Trial order: EditStarting first, then CellDoubleClick (`.probe/t131` doubletap segment).
        s._emit(Events.CellDoubleClick, this.info(hit, hit.sheetArea));
      }
    }
  },
} satisfies ThisType<InteractionState>;
