import type { WorkbookRenderer } from '../rendering.ts';

/** TASK 133 (resize-drag probe): while a row/column boundary is dragged the trial paints 1-px
 * black dotted lines (dot 1 px, gap 1 px — measured on `?side=official&platform=win` screenshots)
 * across the whole canvas — over the header tracks too — at both ends of the row/column being
 * resized: its stationary edge and the edge following the pointer. */
export function drawResizeGuide(renderer: WorkbookRenderer): void {
  const guide = renderer.resizeGuide;
  if (!guide) return;
  const ctx = renderer.selectionContext;
  ctx.save();
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  ctx.setLineDash([1, 1]);
  ctx.beginPath();
  if (guide.row) {
    for (const y of [guide.start, guide.at]) {
      const yy = Math.round(y) + 0.5;
      ctx.moveTo(0, yy);
      ctx.lineTo(renderer.viewWidth, yy);
    }
  } else {
    for (const x of [guide.start, guide.at]) {
      const xx = Math.round(x) + 0.5;
      ctx.moveTo(xx, 0);
      ctx.lineTo(xx, renderer.viewHeight);
    }
  }
  ctx.stroke();
  ctx.restore();
}
