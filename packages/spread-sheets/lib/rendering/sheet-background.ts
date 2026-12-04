import type { WorkbookRenderer } from '../rendering.ts';

export function _paintSheetBackground(renderer: WorkbookRenderer,
    ctx: CanvasRenderingContext2D,
    image: HTMLImageElement,
    option: { layout?: string },
    x: number,
    y: number,
    width: number,
    height: number,
  ): void {
    if (!image.complete || !image.naturalWidth || width <= 0 || height <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
    if (option.layout === 'repeat') {
      const pattern = ctx.createPattern(image, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(x, y, width, height);
        ctx.restore();
        return;
      }
    }
    ctx.drawImage(image, x, y, width, height);
    ctx.restore();
}
