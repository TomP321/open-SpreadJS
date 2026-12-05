import { canvasColor as resolveColor } from '../colors.ts';
import { Style, canvasFont } from '../primitives.ts';

export function paintCellText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  style: Style,
): void {
  if (!text) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w - 1, h - 1);
  ctx.clip();
  ctx.font = canvasFont(style);
  ctx.fillStyle = resolveColor(String(style.foreColor ?? 'black'));
  ctx.textBaseline = 'middle';
  const align = Number(style.hAlign ?? 0);
  let textX: number;
  switch (align) {
    case 2:
      ctx.textAlign = 'right';
      textX = x + w - 3;
      break;
    case 1:
      ctx.textAlign = 'center';
      textX = x + w / 2;
      break;
    default:
      ctx.textAlign = 'left';
      textX = x + 2;
  }
  const lines = text.split('\n');
  const middle =
    y +
    h / 2 -
    ((lines.length - 1) *
      Number(ctx.font.match(/([\d.]+)px/)?.[1] ?? 14) *
      1.2) /
      2;
  lines.forEach((line, index) =>
    ctx.fillText(
      line,
      textX,
      middle + index * Number(ctx.font.match(/([\d.]+)px/)?.[1] ?? 14) * 1.2,
    ),
  );
  ctx.restore();
}
