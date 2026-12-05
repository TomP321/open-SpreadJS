import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { bandFor, scaleFor } from './paint-decoration-scale.ts';

/** Draw the moving-average polyline through the per-point sequence. */
export function strokeSequence(
  pc: PaintContext,
  group: PaintGroup,
  seq: (number | null)[],
  color: string,
  width: number,
  dash: number[],
): void {
  const { ctx } = pc;
  const band = bandFor(pc, group);
  const scale = scaleFor(pc, group);
  const count = Math.max(1, group.categories.length);
  const horizontal = group.horizontal;
  ctx.save();
  ctx.beginPath();
  ctx.rect(band.x - 1, band.y - 1, band.width + 2, band.height + 2);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < seq.length; i++) {
    const v = seq[i];
    if (v === null) {
      started = false;
      continue;
    }
    let catPx: number;
    if (group.kind === 'line') catPx = (i + 0.5) / count;
    else if (group.kind === 'area') catPx = count > 1 ? i / (count - 1) : 0.5;
    else catPx = (i + 0.5) / count;
    const valueRatio = (v - scale.min) / (scale.max - scale.min);
    const x = horizontal
      ? band.x + band.width * valueRatio
      : band.x + band.width * catPx;
    const y = horizontal
      ? band.y + band.height * (1 - catPx)
      : band.y + band.height * (1 - valueRatio);
    if (!started) {
      ctx.moveTo(x, y);
      started = true;
    } else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}
