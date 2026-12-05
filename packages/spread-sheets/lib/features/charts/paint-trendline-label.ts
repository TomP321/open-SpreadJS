import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import { bandFor, scaleFor } from './paint-decoration-scale.ts';

/** Draw the equation / R-squared label near the trendline's right end (trial style). */
export function drawTrendlineLabel(
  pc: PaintContext,
  group: PaintGroup,
  lines: string[],
  endX: number,
  endY: number,
): void {
  if (!lines.length) return;
  const { ctx } = pc;
  const band = bandFor(pc, group);
  // Trial renders the equation/R-squared label italic (black-box screenshot, TASK 92).
  ctx.font = 'italic 12px Calibri, "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#595959';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  const x = Math.min(band.x + band.width - 4, endX - 4);
  let y = Math.max(band.y + 12, endY - 6);
  for (let i = lines.length - 1; i >= 0; i--) {
    ctx.fillText(lines[i], x, y);
    y -= 13;
  }
}

/** Sample a trendline's pixel end-point (for label anchoring). */
export function trendlineEnd(
  pc: PaintContext,
  group: PaintGroup,
  domainHi: number,
  valueAt: (d: number) => number | null,
): { x: number; y: number } | null {
  const band = bandFor(pc, group);
  const scale = scaleFor(pc, group);
  const count = Math.max(1, group.categories.length);
  const v = valueAt(domainHi);
  if (v === null || !Number.isFinite(v)) return null;
  if (group.kind === 'scatter' || group.kind === 'bubble') {
    const x =
      pc.model.xScale.max > pc.model.xScale.min
        ? band.x +
          (band.width * (domainHi - pc.model.xScale.min)) /
            (pc.model.xScale.max - pc.model.xScale.min)
        : band.x;
    return {
      x,
      y: band.y + band.height * (1 - (v - scale.min) / (scale.max - scale.min)),
    };
  }
  let catPx: number;
  if (group.kind === 'area')
    catPx = count > 1 ? (domainHi - 1) / (count - 1) : 0.5;
  else catPx = (domainHi - 0.5) / count;
  const valueRatio = (v - scale.min) / (scale.max - scale.min);
  if (group.horizontal)
    return {
      x: band.x + band.width * valueRatio,
      y: band.y + band.height * (1 - catPx),
    };
  return {
    x: band.x + band.width * catPx,
    y: band.y + band.height * (1 - valueRatio),
  };
}
