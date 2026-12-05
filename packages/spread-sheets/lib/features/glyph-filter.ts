import { LIGHT_BLUE, DARK_BLUE } from './glyph-palette.ts';

/**
 * Vector glyphs for data features. Every shape is authored here with canvas
 * paths, arcs and gradients; nothing in this module is sampled raster data.
 */

export interface FilterGlyphState {
  filtered?: boolean;
  sort?: number;
}

function paintSortArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  up: boolean,
): void {
  ctx.save();
  ctx.beginPath();
  if (up) {
    ctx.moveTo(cx, cy - size * 0.28);
    ctx.lineTo(cx + size * 0.26, cy + size * 0.14);
    ctx.lineTo(cx - size * 0.26, cy + size * 0.14);
  } else {
    ctx.moveTo(cx - size * 0.26, cy - size * 0.14);
    ctx.lineTo(cx + size * 0.26, cy - size * 0.14);
    ctx.lineTo(cx, cy + size * 0.28);
  }
  ctx.closePath();
  const gradient = ctx.createLinearGradient(
    cx,
    cy - size * 0.3,
    cx,
    cy + size * 0.3,
  );
  gradient.addColorStop(0, LIGHT_BLUE);
  gradient.addColorStop(1, DARK_BLUE);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = '#5868a8';
  ctx.lineWidth = 0.6;
  ctx.stroke();
  ctx.restore();
}

function paintFunnel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.44, cy - size * 0.4);
  ctx.lineTo(cx + size * 0.44, cy - size * 0.4);
  ctx.lineTo(cx + size * 0.14, cy + size * 0.02);
  ctx.lineTo(cx + size * 0.14, cy + size * 0.45);
  ctx.lineTo(cx - size * 0.14, cy + size * 0.45);
  ctx.lineTo(cx - size * 0.14, cy + size * 0.02);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(
    cx,
    cy - size * 0.45,
    cx,
    cy + size * 0.45,
  );
  gradient.addColorStop(0, '#b5b5b5');
  gradient.addColorStop(1, '#565656');
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = '#4d4d4d';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.restore();
}

/** Draws the filter-button glyph: normal dropdown, active funnel, or a sort arrow. */
export function drawFilterGlyph(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  state: FilterGlyphState = {},
): void {
  const sort = Number(state.sort) || 0;
  if (state.filtered) {
    paintFunnel(ctx, cx + 1.2, cy - 0.2, 8);
    paintSortArrow(ctx, cx - 4.2, cy + 2.6, 5.4, sort === 1);
    return;
  }
  if (sort) {
    paintSortArrow(ctx, cx, cy, 7, sort === 1);
    return;
  }
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 4, cy - 2);
  ctx.lineTo(cx + 4, cy - 2);
  ctx.lineTo(cx, cy + 2);
  ctx.closePath();
  ctx.fillStyle = '#354b75';
  ctx.fill();
  ctx.restore();
}
