import type { WorkbookRenderer } from '../rendering.ts';

export function drawOutlineButton(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  expand: boolean,
): void {
  const z = renderer.zoom;
  const size = Math.round(18 * z);
  const left = Math.round(x),
    top = Math.round(y);
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(left, top, size, size);
  ctx.strokeStyle = '#828790';
  ctx.lineWidth = 1;
  ctx.strokeRect(left + 0.5, top + 0.5, size - 1, size - 1);
  // TASK 56 (`t56-outline-buttons` raw-pixel scan, zoom 1): the trial glyph is a 2px-thick #666666
  // cross centered at the 18px box center (cx = left+9, cy = top+9): horizontal bar cx-4..cx+3 at
  // rows cy-1..cy, vertical bar cx-1..cx at rows cy-4..cy+2, each bar closed by 1px #b2b2b2 AA caps.
  const cx = left + Math.round(9 * z),
    cy = top + Math.round(9 * z);
  ctx.fillStyle = '#666666';
  ctx.fillRect(
    cx - Math.round(4 * z),
    cy - Math.round(1 * z),
    Math.round(8 * z),
    Math.round(2 * z),
  );
  ctx.fillStyle = '#b2b2b2';
  ctx.fillRect(
    cx - Math.round(5 * z),
    cy - Math.round(1 * z),
    Math.round(1 * z),
    Math.round(2 * z),
  );
  ctx.fillRect(
    cx + Math.round(4 * z),
    cy - Math.round(1 * z),
    Math.round(1 * z),
    Math.round(2 * z),
  );
  if (expand) {
    ctx.fillStyle = '#666666';
    ctx.fillRect(
      cx - Math.round(1 * z),
      cy - Math.round(4 * z),
      Math.round(2 * z),
      Math.round(7 * z),
    );
    ctx.fillStyle = '#b2b2b2';
    ctx.fillRect(
      cx - Math.round(1 * z),
      cy - Math.round(5 * z),
      Math.round(2 * z),
      Math.round(1 * z),
    );
    ctx.fillRect(
      cx - Math.round(1 * z),
      cy + Math.round(3 * z),
      Math.round(2 * z),
      Math.round(1 * z),
    );
  }
  ctx.restore();
}
