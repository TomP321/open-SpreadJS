import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { bandFor, scaleFor } from './paint-decoration-scale.ts';

/** Sample a fitted curve across the extended domain and stroke it, clipped to the plot band. */
export function strokeTrendline(
  pc: PaintContext,
  group: PaintGroup,
  domainLo: number,
  domainHi: number,
  valueAt: (d: number) => number | null,
  color: string,
  width: number,
  dash: number[],
): boolean {
  const { ctx } = pc;
  const band = bandFor(pc, group);
  const scale = scaleFor(pc, group);
  const count = Math.max(1, group.categories.length);
  const horizontal = group.horizontal;
  const xy = (d: number): { x: number; y: number } | null => {
    const v = valueAt(d);
    if (v === null || !Number.isFinite(v)) return null;
    if (group.kind === 'scatter' || group.kind === 'bubble') {
      const x =
        pc.model.xScale.max > pc.model.xScale.min
          ? band.x +
            (band.width * (d - pc.model.xScale.min)) /
              (pc.model.xScale.max - pc.model.xScale.min)
          : band.x;
      return {
        x,
        y:
          band.y +
          band.height * (1 - (v - scale.min) / (scale.max - scale.min)),
      };
    }
    // category domain → pixel along the category axis
    let catPx: number;
    if (group.kind === 'line') catPx = (d - 0.5) / count;
    else if (group.kind === 'area')
      catPx = count > 1 ? (d - 1) / (count - 1) : 0.5;
    else catPx = (d - 0.5) / count; // bar
    const valueRatio = (v - scale.min) / (scale.max - scale.min);
    if (horizontal)
      return {
        x: band.x + band.width * valueRatio,
        y: band.y + band.height * (1 - catPx),
      };
    return {
      x: band.x + band.width * catPx,
      y: band.y + band.height * (1 - valueRatio),
    };
  };
  const steps = 60;
  ctx.save();
  ctx.beginPath();
  ctx.rect(band.x - 1, band.y - 1, band.width + 2, band.height + 2);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  let started = false;
  let painted = false;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const d = domainLo + (domainHi - domainLo) * (i / steps);
    const p = xy(d);
    if (!p) {
      started = false;
      continue;
    }
    if (!started) {
      ctx.moveTo(p.x, p.y);
      started = true;
    } else ctx.lineTo(p.x, p.y);
    painted = true;
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  return painted;
}
