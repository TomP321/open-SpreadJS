import { SLICER_TEXT_INSET } from './types.ts';
import type { SlicerItem } from './types.ts';
import { SlicerStyle, resolveSlicerColor } from './styles.ts';
import { resolveParts, fillStyle, canvasFont } from './slicer-paint-style.ts';
import { slicerLayout } from './slicer-grid-layout.ts';
import { paintHeader } from './slicer-paint-header.ts';
import { itemKey, paintItemBox, itemDisplay } from './slicer-paint-item.ts';
import { ellipsis } from './slicer-paint-text.ts';
import { paintScrollbar } from './slicer-paint-scrollbar.ts';
import { paintOuterBorder } from './slicer-paint-border.ts';

export interface PaintState {
  items: SlicerItem[];
  hoverItem: number;
  hoverIcon: 'none' | 'multi' | 'clear';
  first: number;
  filtered: boolean;
  multiSelect: boolean;
  /** visuallyNoDataItems(): grey + strike-through the no-data items (trial default). */
  visualNoData?: boolean;
  /** Selected slicers draw a gray #808080 outer ring instead of the blue border (trial). */
  selected?: boolean;
  zoom: number;
  width: number;
  height: number;
  itemHeight: number;
  columnCount: number;
  showHeader: boolean;
  caption: string;
}

export function paintSlicer(
  ctx: CanvasRenderingContext2D,
  style: SlicerStyle,
  state: PaintState,
): void {
  const { zoom, width, height } = state;
  const whole = resolveParts(style, 'wholeSlicerStyle');
  const layout = slicerLayout(
    width,
    height,
    state.itemHeight,
    state.columnCount,
    state.items.length,
    state.showHeader,
  );
  ctx.save();
  ctx.fillStyle = fillStyle(ctx, whole.back, { x: 0, y: 0, width, height });
  ctx.fillRect(0, 0, width, height);
  if (state.showHeader) paintHeader(ctx, style, state, width, layout);
  // Trial: items live in a list area that ends at height-12 (the scrollbar rail
  // bottom); the last partially visible row is cut there with no bottom ring,
  // leaving a white band before the panel border.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height - 11);
  ctx.clip();
  const visible = state.items.slice(state.first, state.first + layout.capacity);
  visible.forEach((item, index) => {
    const rect = layout.button(index);
    const key = itemKey(
      item,
      state.hoverItem === state.first + index,
      state.visualNoData !== false,
    );
    const parts = resolveParts(style, key);
    const rawBack = parts.back;
    const isGrad = !!rawBack && typeof rawBack === 'object';
    // Raw gradient stops retain their original optional array shape.
    const stops = isGrad
      ? ((rawBack as { stops?: { color: string }[] }).stops ?? [])
      : [];
    const solidColor = isGrad
      ? undefined
      : resolveSlicerColor(rawBack ?? 'transparent') || '#ffffff';
    const topColor = isGrad ? (stops[0]?.color ?? '#ffffff') : solidColor;
    const bottomColor = isGrad
      ? (stops[stops.length - 1]?.color ?? '#ffffff')
      : solidColor;
    // mixHex needs #rrggbb: named/transparent/rgb() backgrounds (unselected items)
    // mix against white in the trial, not against black (that darkened the inner rings).
    const clean = (c?: string) =>
      c && /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#ffffff';
    const rowIndex = Math.floor(index / layout.columns);
    paintItemBox(
      ctx,
      rect,
      rowIndex,
      fillStyle(ctx, parts.back, rect),
      clean(topColor),
      clean(bottomColor),
      parts.border,
    );
    const font = canvasFont(style.info(key)?.raw(), zoom);
    ctx.font = font;
    ctx.fillStyle = parts.fore;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    // Trial text region (pixel scan, 2-column ellipsis): ~8px is reserved on the
    // right of the item text — "Washington" gets cut to "Washingt..." in a 79px box.
    const textMax = rect.width - SLICER_TEXT_INSET - 8;
    const text = ellipsis(
      ctx,
      itemDisplay(item),
      rect.x + SLICER_TEXT_INSET,
      textMax,
    );
    // Trial scans (itemHeight 21/32, rows 0 and 1): the text centre sits at
    // boxTop + (itemHeight+3)/2 for the first row and + (itemHeight+5)/2 below
    // (the first box is one pixel shorter), i.e. always the box's centre minus
    // the bottom border pixel.
    const textY = rect.y + state.itemHeight / 2 + (rowIndex === 0 ? 1.5 : 2.5);
    ctx.fillText(text, rect.x + SLICER_TEXT_INSET, textY);
    // Trial: visuallyNoDataItems(true) draws a 1px strike-through over no-data item text.
    if (item.noData && state.visualNoData !== false) {
      ctx.fillRect(
        rect.x + SLICER_TEXT_INSET - 1,
        Math.round(textY),
        ctx.measureText(text).width + 2,
        1,
      );
    }
  });
  ctx.restore();
  if (layout.scrollbar)
    paintScrollbar(
      ctx,
      layout.scrollbar,
      state.first,
      state.items.length,
      layout.capacity,
    );
  paintOuterBorder(ctx, style, width, height, state.selected === true);
  ctx.restore();
}
