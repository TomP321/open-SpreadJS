import type { PaintGroup, PaintModel } from './paint-model.ts';
import type { JsonRecord } from './types.ts';
import type { LegendEntry } from './paint-legend-entries.ts';
import { BOTTOM_GUTTER, computeLayout, RIGHT_GUTTER } from './layout.ts';
import type { ChartLayout } from './layout.ts';
import { AXIS_FONT } from './paint-axis-style.ts';

function measure(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
): number {
  ctx.font = font;
  return ctx.measureText(text).width;
}

export function chartPaintLayout(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  model: PaintModel,
  primary: PaintGroup | undefined,
  horizontal: boolean,
  titleInfo: JsonRecord,
  legendInfo: JsonRecord,
  axesInfo: JsonRecord,
  legendEntries: LegendEntry[],
  valueLabels: string[],
  userBorderW: number,
): ChartLayout {
  const isPieLike =
    !primary || primary.kind === 'pie' || primary.kind === 'doughnut';
  const isArea = !!primary && primary.kind === 'area';
  const isXY =
    !!primary && (primary.kind === 'scatter' || primary.kind === 'bubble');
  const isRadar = !!primary && primary.kind === 'radar';
  // Stock family (trial-measured): no legend is painted; the plot uses the
  // standard title band and bottom band (42.5..254 on the 420x280 reference),
  // a 16 px right margin (single axis) / 26 px (secondary axis), and its left
  // gutter floor is 16 px (bar charts keep 23).
  const isStock = model.groups.some((g) => g.kind === 'stock');
  const categories =
    primary && !isPieLike ? primary.categories.map(String) : [];
  const valueWidths = valueLabels.map((text) => measure(ctx, text, AXIS_FONT));
  const categoryWidths = categories.map((text) =>
    measure(ctx, text, AXIS_FONT),
  );
  const catHidden = axesInfo.primaryCategory?.visible === false;
  // Trial-measured gutters: scatter/bubble use a wide plot (left 17, right 7)
  // with extra headroom under the title band; radar keeps the bar gutters but
  // a 28 px bottom band for its outer category labels.
  let leftGutter: number;
  switch (true) {
    case isPieLike:
      leftGutter = 0;
      break;
    case isStock:
      leftGutter = Math.max(
        model.secondaryScale ? 16 : 23,
        ...valueWidths.map((w) => w + 8),
      );
      break;
    case isXY:
      leftGutter = Math.max(17, ...valueWidths.map((w) => w + 9));
      break;
    case horizontal:
      leftGutter = catHidden
        ? 6
        : Math.max(20, ...categoryWidths.map((w) => w + 10));
      break;
    default:
      leftGutter = Math.max(23, ...valueWidths.map((w) => w + 8));
  }
  // Horizontal bar charts keep the last value label inside the frame: the
  // right edge sits half a label-width (plus a small pad) from the chart edge.
  const hRightGutter =
    horizontal && valueLabels.length
      ? Math.max(6, Math.round(Math.max(...valueWidths) / 2) + 3)
      : 6;
  // The trial lays areas (stacked or not) on a wider band: right margin ~21 px.
  let rightGutter: number;
  switch (true) {
    case isXY:
      rightGutter = 7;
      break;
    case isStock:
      rightGutter = model.secondaryScale ? 26 : 16;
      break;
    case horizontal:
      rightGutter = hRightGutter;
      break;
    case isArea:
      rightGutter = 21;
      break;
    default:
      rightGutter = RIGHT_GUTTER;
  }
  let bottomGutter: number;
  switch (true) {
    case isPieLike:
      bottomGutter = 0;
      break;
    case isStock:
      bottomGutter = BOTTOM_GUTTER;
      break;
    case isRadar || horizontal:
      bottomGutter = 28;
      break;
    case catHidden:
      bottomGutter = 12;
      break;
    default:
      bottomGutter = BOTTOM_GUTTER;
  }
  const layout = computeLayout(width, height, {
    titleText: String(titleInfo.text ?? ''),
    titleFontSize: Number(titleInfo.fontSize ?? 18.67),
    legendVisible:
      legendInfo.visible !== false && legendEntries.length > 0 && !isStock,
    legendPosition: Number(legendInfo.position ?? 4),
    leftGutter:
      leftGutter +
      (axesInfo.primaryValue?.title?.text && !isPieLike && !horizontal
        ? 24
        : 0),
    rightGutter,
    bottomGutter:
      bottomGutter +
      (!isPieLike &&
      !horizontal &&
      axesInfo.primaryCategory?.title?.text &&
      axesInfo.primaryCategory?.visible !== false
        ? 18
        : 0) +
      (legendInfo.visible !== false && Number(legendInfo.position ?? 4) === 4
        ? Math.max(0, (Number(legendInfo.fontSize ?? 12) - 12) * 1.5)
        : 0),
    horizontal,
    pieLike: isPieLike,
    areaStackedLike: isArea && !!primary?.stacked && !primary?.percent,
    topPadExtra: isXY ? 11 : 0,
    leftFloor: isStock && model.secondaryScale ? 16 : 23,
    inset: userBorderW,
  });
  // The trial extends the category axis to the line layout whenever the chart
  // contains a PRIMARY-axis line group (bars share the widened bands). A
  // candle-stock group without a volume pair uses the same wide band (measured:
  // the trial lays its categories on pitch (width-12-left)/n).
  const candleSingle =
    isStock &&
    !model.secondaryScale &&
    model.groups.some((g) => g.kind === 'stock' && g.series.length >= 4);
  if (
    model.groups.some((g) => g.kind === 'line' && g.axisGroup !== 1) ||
    candleSingle
  )
    layout.plot = layout.plotLine;
  // A category-axis title band lifts the bottom legend (trial-measured 18 px).
  if (
    layout.legend &&
    !isPieLike &&
    !horizontal &&
    axesInfo.primaryCategory?.title?.text &&
    axesInfo.primaryCategory?.visible !== false &&
    Number(legendInfo.position ?? 4) === 4
  )
    layout.legend.y -= 18;
  // A larger legend font raises the legend (trial: ~1.2 px per size point).
  if (
    layout.legend &&
    legendInfo.visible !== false &&
    Number(legendInfo.position ?? 4) === 4
  )
    layout.legend.y -= Math.max(
      0,
      (Number(legendInfo.fontSize ?? 12) - 12) * 1.2,
    );
  return layout;
}
