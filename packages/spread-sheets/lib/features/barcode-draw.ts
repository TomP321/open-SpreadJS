import type { BarcodePaintSpec } from './barcode-types.ts';
import { barcodeLayout } from './barcode-layout.ts';
/**
 * Paints the barcode so the whole symbol fits inside the cell rectangle
 * (`min(maxWidth, w)` x `h`); painting is clipped to that rectangle exactly
 * like the official.
 */
export function drawBarcode(
  ctx: CanvasRenderingContext2D,
  spec: BarcodePaintSpec,
  x: number,
  y: number,
  w: number,
  h: number,
  maxWidth = w,
): void {
  const cw = Math.max(1, Math.min(maxWidth, w));
  const layout = barcodeLayout(spec, x, y, cw, h);
  if (!layout || cw < 3 || h < 3) return;
  const color = spec.color ?? '#000000';
  const back = spec.backColor ?? '#ffffff';
  ctx.save();
  ctx.beginPath();
  ctx.rect(layout.clip.x, layout.clip.y, layout.clip.width, layout.clip.height);
  ctx.clip();
  ctx.fillStyle = color;
  if (layout.runs) {
    const quiet = layout.quiet ?? { left: 0, top: 0, right: 0, bottom: 0 };
    // Background only behind the symbol (with its quiet zone), like the official.
    const bgLeft = Math.max(
      x,
      Math.round(layout.x - quiet.left * layout.module),
    );
    const bgRight = Math.min(
      x + cw,
      Math.ceil(layout.x + layout.width + quiet.right * layout.module),
    );
    ctx.fillStyle = back;
    ctx.fillRect(bgLeft, y, bgRight - bgLeft, h);
    ctx.fillStyle = color;
    let offset = 0;
    for (let i = 0; i < layout.runs.length; i++) {
      const left = Math.round(layout.x + layout.module * offset);
      offset += layout.runs[i];
      const right = Math.round(layout.x + layout.module * offset);
      if (i % 2 === 0 && right > left)
        ctx.fillRect(
          left,
          Math.round(layout.y),
          right - left,
          Math.round(layout.height),
        );
    }
  } else if (layout.grid) {
    const { grid, module, rowHeight } = layout;
    ctx.fillStyle = back;
    ctx.fillRect(
      Math.round(layout.x - 1),
      Math.round(layout.y - 1),
      Math.ceil(layout.width + 2),
      Math.ceil(layout.height + 2),
    );
    ctx.fillStyle = color;
    for (let r = 0; r < grid.length; r++) {
      const top = Math.round(layout.y + r * rowHeight);
      const bottom = Math.round(layout.y + (r + 1) * rowHeight);
      if (bottom <= top) continue;
      const row = grid[r];
      let c = 0;
      while (c < row.length) {
        if (!row[c]) {
          c++;
          continue;
        }
        let run = 1;
        while (c + run < row.length && row[c + run]) run++;
        const left = Math.round(layout.x + c * module);
        const right = Math.round(layout.x + (c + run) * module);
        if (right > left) ctx.fillRect(left, top, right - left, bottom - top);
        c += run;
      }
    }
  }
  if (layout.label) {
    ctx.font = '10px Arial, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(layout.label.text, layout.label.cx, layout.label.baseline);
  }
  ctx.restore();
}
