import {
  SLICER_BLANK_TEXT,
  slicerBlankLabel,
  SLICER_BUTTON_RADIUS,
} from './types.ts';
import type { SlicerItem } from './types.ts';
import type { ItemRect } from './slicer-grid-layout.ts';
import { mixHex } from './slicer-paint-style.ts';

export function itemDisplay(item: SlicerItem): string {
  return item.text === '' || item.text === SLICER_BLANK_TEXT
    ? slicerBlankLabel()
    : item.text;
}

export function itemKey(
  item: SlicerItem,
  hovered: boolean,
  visualNoData = true,
): string {
  // Style slot names: selectedItemWithDataStyle / unSelectedItemWithDataStyle /
  // hoveredSelectedItemWithDataStyle / ... (capital only after the "hovered" prefix).
  // Trial: with visuallyNoDataItems(false) the no-data slots are not applied.
  const data = item.noData && visualNoData ? 'WithNoData' : 'WithData';
  let name: string;
  if (item.selected) name = hovered ? 'hoveredSelectedItem' : 'selectedItem';
  else name = hovered ? 'hoveredUnSelectedItem' : 'unSelectedItem';
  return `${name}${data}Style`;
}

/**
 * Item button in the trial's rendering (pixel scans): row 0 is a 1px ring in the
 * style's border colour all around. Rows below the first add a horizontal-only
 * 2px ring at the top (outer #cccccc / inner fill-blended) and the mirrored pair
 * at the bottom; the side columns stay the plain 1px borders (dark left, lighter
 * right, faint #d7d7d7 shadow outside the right edge). Side-adjacent ring pixels
 * are left to the rounded-corner anti-aliasing — no full inner stroke (that
 * painted an extra light column along both sides).
 */
export function paintItemBox(
  ctx: CanvasRenderingContext2D,
  rect: ItemRect,
  row: number,
  fill: string | CanvasGradient,
  fillColorTop: string,
  fillColorBottom: string,
  border: string,
): void {
  const { x, width } = rect;
  const y = Math.round(rect.y);
  const h = rect.height;
  const w = Math.round(width);
  const fallback = border && border !== 'transparent' ? border : '#999999';
  const outer = row === 0 ? fallback : mixHex(fallback, '#ffffff', 0.5);
  // Trial scan: the inner ring row is the 50% mix of the border with the fill AT
  // that edge — for gradient fills the top ring is tinted by the first stop, the
  // bottom ring by the last one (olive #c9be7f top, neutral #cac7c5 bottom).
  const innerTop = mixHex(fallback, fillColorTop, 0.5);
  const innerBottom = mixHex(fallback, fillColorBottom, 0.5);
  const radius = SLICER_BUTTON_RADIUS + 0.5;
  ctx.fillStyle = fill;
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  ctx.fill();
  ctx.strokeStyle = outer;
  ctx.lineWidth = 1;
  roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, radius);
  ctx.stroke();
  if (row > 0) {
    // Top ring: outer stroke pixel on y, inner on y+1 (both from the corner's end).
    ctx.fillStyle = innerTop;
    ctx.fillRect(x + 3, y + 1, w - 6, 1);
    // Bottom ring: inner on y+h-2, outer stroke pixel on y+h-1.
    ctx.fillStyle = innerBottom;
    ctx.fillRect(x + 3, y + h - 2, w - 6, 1);
  }
  ctx.fillStyle = fallback;
  ctx.fillRect(x, y + 3, 1, h - 6);
  ctx.fillStyle = mixHex(innerBottom, '#ffffff', 0.15);
  ctx.fillRect(x + w - 1, y + 3, 1, h - 6);
  // Trial: a faint 1px shadow column sits just outside the right border.
  ctx.fillStyle = '#d7d7d7';
  ctx.fillRect(x + w, y + 3, 1, h - 6);
  if (row === 0) {
    // Trial: row 0's bottom border is a 2px band — a faint fill-tinted pixel
    // (scans: #b9d0e4 blue, #fafafa white, #f1ecxe7 amber ≈ 10% of the gradient
    // BOTTOM colour over white) one row above the darker border row.
    ctx.fillStyle = mixHex(fillColorBottom, fallback, 0.08);
    ctx.fillRect(x + 3, y + h - 2, w - 6, 1);
    ctx.fillStyle = mixHex(fallback, '#ffffff', 0.12);
    ctx.fillRect(x + 3, y + h - 1, w - 6, 1);
  }
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
