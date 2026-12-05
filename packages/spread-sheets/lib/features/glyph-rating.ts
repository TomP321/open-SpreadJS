import { BLUE } from './glyph-palette.ts';

export function paintRatings(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  ratings: number,
  index: number,
): void {
  // Four connected bars; the four-rating set skips the single-filled state.
  const unit = size / 18;
  let filled = index;
  if (ratings === 4) filled = index === 0 ? 0 : index + 1;
  for (let i = 0; i < 4; i++) {
    const height = (7 + 3 * i) * unit;
    const bx = x + (2 + 3 * i) * unit,
      by = y + 17 * unit - height;
    ctx.fillStyle = i < filled ? BLUE : '#bfbfbf';
    ctx.fillRect(bx, by, 4 * unit, height);
    ctx.strokeStyle = '#7f7f7f';
    ctx.lineWidth = unit;
    ctx.strokeRect(bx + unit / 2, by + unit / 2, 3 * unit, height - unit);
  }
}

export function paintQuarters(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  index: number,
  count: number,
): void {
  const radius = size * 0.42;
  const fraction =
    count <= 1 ? 1 : Math.max(0, Math.min(1, index / (count - 1)));
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#595959';
  ctx.lineWidth = Math.max(0.8, size / 22);
  ctx.stroke();
  if (fraction > 0) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    if (fraction >= 1) ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    else
      ctx.arc(
        cx,
        cy,
        radius,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * fraction,
      );
    ctx.closePath();
    ctx.fillStyle = '#595959';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = '#4d4d4d';
  ctx.lineWidth = Math.max(0.8, size / 22);
  ctx.stroke();
  ctx.restore();
}

export function paintBoxes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  index: number,
): void {
  const gap = size / 18;
  const total = (size * 15) / 18;
  const box = (total - gap) / 2;
  const left = x + (size * 2) / 18;
  const top = y + (size * 2) / 18;
  for (let i = 0; i < 4; i++) {
    const bx = left + (i % 2) * (box + gap);
    const by = top + Math.floor(i / 2) * (box + gap);
    ctx.fillStyle = i < index ? BLUE : '#b5b5b5';
    ctx.fillRect(bx, by, box, box);
    ctx.strokeStyle = '#595959';
    ctx.lineWidth = Math.max(0.65, size / 26);
    ctx.strokeRect(
      bx + 0.35,
      by + 0.35,
      Math.max(0.5, box - 0.7),
      Math.max(0.5, box - 0.7),
    );
  }
}
