import { asRecord } from '../../object-access.ts';
import { SlicerStyle, resolveSlicerColor } from './styles.ts';
import type { PaintState } from './slicer-paint-list.ts';
import type { SlicerLayout } from './slicer-grid-layout.ts';
import { canvasFont, mixHex } from './slicer-paint-style.ts';
import { ellipsis } from './slicer-paint-text.ts';
import { paintMultiIcon, paintFunnel } from './slicer-paint-icons.ts';
import { SLICER_ITEM_LEFT, SLICER_HEADER_HEIGHT } from './types.ts';

export function paintHeader(
  ctx: CanvasRenderingContext2D,
  style: SlicerStyle,
  state: PaintState,
  width: number,
  layout: SlicerLayout,
): void {
  const json = style.info('headerStyle')?.raw();
  ctx.font = canvasFont(json, state.zoom, 'bold 11pt calibri');
  ctx.fillStyle = resolveSlicerColor(String(json?.foreColor ?? 'black'));
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const funnelX = width - 28;
  const multiX = width - 53;
  const centerY = Math.round(layout.headerHeight / 2);
  if (state.multiSelect) paintIconBox(ctx, multiX - 4);
  ctx.fillText(
    ellipsis(ctx, state.caption, 10, multiX - 14),
    10,
    centerY + state.zoom,
  );
  paintMultiIcon(ctx, multiX, centerY, state.zoom);
  paintFunnel(
    ctx,
    funnelX,
    centerY,
    state.zoom,
    state.filtered || state.hoverIcon === 'clear',
  );
  paintHeaderLine(ctx, style, width);
}

/**
 * Amber gradient box behind the multi-select icon while multi-select is ON
 * (trial scan: local x 129..152, y -1..20, top #f8e576 → bottom #fefbe8,
 * 1px #999999 side edges).
 */
function paintIconBox(ctx: CanvasRenderingContext2D, x: number): void {
  const grad = ctx.createLinearGradient(0, -1, 0, 20);
  grad.addColorStop(0, '#f8e576');
  grad.addColorStop(1, '#fefbe8');
  ctx.fillStyle = grad;
  ctx.fillRect(x, -1, 24, 21);
  ctx.fillStyle = '#999999';
  ctx.fillRect(x, 0, 1, 20);
  ctx.fillRect(x + 23, 0, 1, 20);
}

/**
 * Trial header separator (pixel scans): headerStyle.borderBottom resolved to a
 * colour, then 50% mixed with white — light1 #adcdea, light2 #f6be98,
 * dark3/other1 #d2d2d2, light4 #ffdf80; drawn 2px from the item margin.
 */
function paintHeaderLine(
  ctx: CanvasRenderingContext2D,
  style: SlicerStyle,
  width: number,
): void {
  const json = style.info('headerStyle')?.raw();
  const bottom = asRecord(json?.borderBottom);
  const token = resolveSlicerColor(String(bottom?.borderColor ?? ''));
  const color = /^#[0-9a-fA-F]{6}$/.test(token)
    ? mixHex(token, '#ffffff', 0.5)
    : '#adcdea';
  ctx.fillStyle = color;
  ctx.fillRect(
    SLICER_ITEM_LEFT,
    SLICER_HEADER_HEIGHT - 1,
    width - SLICER_ITEM_LEFT - 1,
    2,
  );
}
