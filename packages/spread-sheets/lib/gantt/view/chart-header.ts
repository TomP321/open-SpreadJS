import type { Timescale, TimescaleTier } from '../appearance.ts';
import type { GanttChartDrawOptions } from './chart-options.ts';
import type { GanttChartGeometry } from './chart-geometry.ts';
import {
  GANTT_COLORS,
  GANTT_TIER_HEIGHT,
  HEADER_FONT,
} from './chart-constants.ts';
import {
  tierTickIndexes,
  tierTickLabel,
  type TierFormatContext,
} from './tiers.ts';

/** Approximate day length of one tick per tier unit, used only to place the label of the last tick. */
const TIER_SPAN_DAYS: Record<number, number> = {
  1: 365,
  2: 182,
  3: 91,
  4: 30,
  5: 10,
  6: 7,
  7: 1,
  8: 1,
  9: 1,
};

export function drawChartHeader(
  ctx: CanvasRenderingContext2D,
  options: GanttChartDrawOptions,
  timescale: Timescale,
  x: number,
  y: number,
  width: number,
  headerHeight: number,
  scrollX: number,
  geometry: GanttChartGeometry,
  firstColumn: number,
  lastColumn: number,
  dayWidth: number,
): void {
  const { dayAt, columnX } = geometry;
  // --- timescale header -------------------------------------------------------
  ctx.fillStyle = GANTT_COLORS.bodyBackground;
  ctx.fillRect(x, y, width + 2, headerHeight);
  ctx.font = HEADER_FONT;
  ctx.textBaseline = 'middle';

  // One tier band: tick lines at the tier unit's calendar boundaries and the tick labels. The
  // lower band's ticks cut only through the band itself, the upper band's lines span the whole
  // header (trial: the week lines cross both tiers, the day ticks only the lower one).
  const bandHeight = Math.min(GANTT_TIER_HEIGHT, headerHeight);
  const tierFormat: TierFormatContext = {
    projectStart: options.projectStart,
    projectFinish: options.projectFinish,
  };
  const drawTierBand = (
    tier: TimescaleTier,
    bandTop: number,
    spanFullHeader: boolean,
  ): void => {
    const ticks = tierTickIndexes(dayAt, firstColumn, lastColumn, tier);
    const lineTop = spanFullHeader ? y : bandTop + 1;
    const bandBottom = y + headerHeight;
    if (tier.labelAlign === 'Center') ctx.textAlign = 'center';
    else ctx.textAlign = tier.labelAlign === 'Right' ? 'right' : 'left';
    for (let k = 0; k < ticks.length; k++) {
      const i = ticks[k];
      const left = columnX(i);
      if (left > x + width + 1) break;
      const next =
        ticks[k + 1] ??
        i + TIER_SPAN_DAYS[tier.unit ?? 7] * Math.max(1, tier.count);
      if (columnX(next) <= x - 1) continue;
      if (
        tier.showTickLines &&
        (i > firstColumn || scrollX > 0) &&
        left >= x - 1
      ) {
        ctx.strokeStyle = GANTT_COLORS.headerLine;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(left + 0.5, lineTop);
        ctx.lineTo(left + 0.5, bandBottom);
        ctx.stroke();
      }
      const label = tierTickLabel(dayAt(i), tier, dayWidth, tierFormat);
      if (!label) continue;
      ctx.fillStyle = GANTT_COLORS.headerText;
      let textX: number;
      if (tier.labelAlign === 'Center') textX = (left + columnX(next) + 1) / 2;
      else textX = tier.labelAlign === 'Right' ? columnX(next) - 5 : left + 5;
      ctx.fillText(label, textX, bandTop + bandHeight / 2 + 3);
    }
  };
  drawTierBand(
    timescale.tierMode === 3 ? timescale.topTier : timescale.middleTier,
    y,
    true,
  );
  drawTierBand(timescale.bottomTier, y + headerHeight - bandHeight, false);

  // header bottom border (the trial's line sits on the first body pixel, y = headerHeight).
  ctx.strokeStyle = GANTT_COLORS.headerLine;
  ctx.beginPath();
  ctx.moveTo(x, y + headerHeight + 0.5);
  ctx.lineTo(x + width, y + headerHeight + 0.5);
  ctx.stroke();
}
