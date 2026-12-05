import type { ShapeControl } from './shape-geometry.ts';

export function paintControlListBox(
  ctx: CanvasRenderingContext2D,
  control: ShapeControl,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.strokeRect(x + w - 14.5, y + 0.5, 14, h - 1);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(x + w - 14, y + 14, 13, Math.max(10, h * 0.3));
  (String((control.items ?? []).join('\n')) || text)
    .split('\n')
    .slice(0, Math.max(1, Math.floor((h - 4) / 16)))
    .forEach((item, i) => {
      ctx.fillStyle = i === 0 ? '#4472c4' : 'transparent';
      if (i === 0) ctx.fillRect(x + 1, y + 1 + i * 16, w - 16, 15);
      ctx.fillStyle = i === 0 ? '#ffffff' : '#111111';
      ctx.font = '12px Calibri, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(item, x + 4, y + 8 + i * 16);
    });
}
