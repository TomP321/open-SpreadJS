import type { WorkbookRenderer } from '../rendering.ts';

export function drawCameraOutlines(renderer: WorkbookRenderer, ): void {
    const s = renderer.sheet;
    if (!s) return;
    const cameras = s.shapes.all().filter(shape => shape.isCamera());
    if (!cameras.length) return;
    const ctx = renderer.selectionContext;
    ctx.save();
    ctx.strokeStyle = '#00913d';
    ctx.lineWidth = 2;
    for (const camera of cameras) {
      const rect = camera._cameraRange(renderer);
      if (!rect) continue;
      const x0 = Math.max(0, rect.x0), y0 = Math.max(0, rect.y0);
      const x1 = Math.min(renderer.viewWidth, rect.x1), y1 = Math.min(renderer.viewHeight, rect.y1);
      if (x1 > x0 && y1 > y0) ctx.strokeRect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2);
    }
    ctx.restore();
}
