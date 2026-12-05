import type { InteractionState } from './interaction-state.ts';
export const interactionSelectionHandleMethods = {
  handleHit(event: MouseEvent): 'fill' | 'move' | undefined {
    const s = this.view.sheet!,
      range = s.getSelections().at(-1);
    if (!range || range.row < 0 || range.col < 0) return;
    const rect = this.view.rangeRect(range),
      { x, y } = this.point(event);
    // TASK 133 (fill-handle zone probe): on the trial the `crosshair` zone spans −3..+1 px around the
    // selection's bottom-right corner on each axis (measured at every pixel offset); ours used ±5.
    const sfx = x - rect.x - rect.width,
      sfy = y - rect.y - rect.height;
    if (
      this.view.workbook.options.allowUserDragFill &&
      sfx >= -3 &&
      sfx <= 1 &&
      sfy >= -3 &&
      sfy <= 1
    )
      return 'fill';
    // TASK 161 (`.probe/t161/fill3.mjs`, 0.5-px sweeps of all four corners, both sides): the `move` band is two strips — a vertical
    // one (±3 px of the left/right border) over the selection's own HEIGHT and a horizontal one over its own WIDTH — so the
    // four outer corner quadrants are the plain arrow (ours used a bounding box and painted `move` there too).
    const insideX = x >= rect.x && x < rect.x + rect.width,
      insideY = y >= rect.y && y < rect.y + rect.height;
    if (
      this.view.workbook.options.allowUserDragDrop &&
      ((insideY &&
        (Math.abs(x - rect.x) <= 3 ||
          Math.abs(x - rect.x - rect.width) <= 3)) ||
        (insideX &&
          (Math.abs(y - rect.y) <= 3 ||
            Math.abs(y - rect.y - rect.height) <= 3)))
    )
      return 'move';
  },
} satisfies ThisType<InteractionState>;
