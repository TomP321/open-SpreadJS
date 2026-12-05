import { type AxisSlot } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function clipCell(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  row: AxisSlot,
  col: AxisSlot,
  action: () => void,
): void {
  const previousDepth = renderer.contextDepth;
  ctx.save();
  try {
    ctx.beginPath();
    // TASK 112 (Windows display scales 125-175 %): with a fractional devicePixelRatio the slot
    // edges fall on fractional DEVICE pixels, and the clip used to slice the device-snapped
    // gridline fill right through its only pixel — lines came out pale/broken. Round the clip
    // out to whole device pixels (max shift < 1 device px, visible at fractional dpr only).
    const dpr = renderer.dpr;
    if (dpr && !Number.isInteger(dpr)) {
      const inv = 1 / dpr;
      const x0 = Math.floor(col.min * dpr),
        x1 = Math.ceil(col.max * dpr);
      const y0 = Math.floor(row.min * dpr),
        y1 = Math.ceil(row.max * dpr);
      ctx.rect(x0 * inv, y0 * inv, (x1 - x0) * inv, (y1 - y0) * inv);
    } else {
      ctx.rect(col.min, row.min, col.max - col.min, row.max - row.min);
    }
    ctx.clip();
    action();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!renderer.paintWarnings.has(message)) {
      renderer.paintWarnings.add(message);
      console.warn(
        `Sheetsmith: could not paint cell ${row.index},${col.index}: ${message}`,
      );
    }
  } finally {
    while (renderer.contextDepth > previousDepth) ctx.restore();
  }
}
