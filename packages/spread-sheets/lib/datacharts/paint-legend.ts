import type { PlotStyle, Rect } from './paint-types.ts';
import { inkWidth } from './paint-text.ts';
import type { BoundPlot } from './binding.ts';
import { DEFAULT_PALETTE } from './data-chart.ts';

export function legendMaxWidth(
  ctx: CanvasRenderingContext2D,
  items: string[],
  style: PlotStyle,
): number {
  let max = 0;
  for (const item of items)
    max = Math.max(max, inkWidth(ctx, String(item), style.labelFont));
  return max;
}

export function paintLegend(
  ctx: CanvasRenderingContext2D,
  items: string[],
  area: Rect,
  palette: string[],
  style: PlotStyle,
  bound?: BoundPlot,
): void {
  ctx.font = style.labelFont;
  // Trial (measured): 14x14 swatches 16 px past the plot edge, text 23 px after
  // the swatch, 28 px pitch, block centred on the plot area. When the block
  // does not fit the plot height it wraps into column-major columns
  // (collection-ops small blank pie: 5 items in 2-row columns).
  const itemHeight = 28;
  // The trial starts a new column when the block no longer fits the
  // vertical band (measured on the small blank pie: 5 items in 2-row
  // columns); ~24 px of the band is reserved for the centring slack.
  const perCol = Math.max(1, Math.floor((area.height - 24) / itemHeight));
  const cols = Math.max(1, Math.ceil(items.length / perCol));
  const colWidth =
    cols > 1
      ? Math.max(
          inkWidth(ctx, items[items.length - 1] ?? '', style.labelFont),
          legendMaxWidth(ctx, items, style),
        ) + 32
      : 0;
  const total = Math.min(items.length, perCol) * itemHeight;
  const y0 =
    area.y + Math.max(0, (area.height - total) / 2 + itemHeight / 2 - 7);
  items.forEach((item, index) => {
    const col = Math.floor(index / perCol);
    const row = index % perCol;
    const y = y0 + row * itemHeight;
    const x = area.x + 16 + col * colWidth;
    // Legend entries are the colour keys / value series in palette order, so the
    // swatch colour is the palette slot of the item itself (trial behaviour).
    const color =
      palette[index % palette.length] ??
      DEFAULT_PALETTE[index % DEFAULT_PALETTE.length];
    void bound;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 14, 14);
    ctx.fillStyle = style.labelColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(item), x + 23, y + 7);
  });
}

/** Width the trial reserves for a legend column with these labels (measured on
 *  the stacked-colour, value-names and blank-sample crops): the label ink plus
 *  48 px (16 px in front of the swatch, the 14 px swatch, the 9 px gap and the
 *  trailing pad), with a floor of 64 px. */
export function legendReserve(
  ctx: CanvasRenderingContext2D,
  items: string[],
  style: PlotStyle,
): number {
  return Math.max(64, legendMaxWidth(ctx, items, style) + 48);
}
