import type { SlicerStyle } from './styles.ts';
import type { PivotTableTimelineSlicer } from './pivot-slicer.ts';
import type { TimelineLayout } from './timeline-layout.ts';
import { parts } from './timeline-paint-style.ts';
import { canvasFont, fillStyle } from './paint.ts';
import {
  PERIOD1_ROW_Y,
  PERIOD1_ROW_HEIGHT,
  LABEL_ROW_Y,
  BAND_TOP,
  BAND_HEIGHT,
  LABEL_ROW_HEIGHT,
} from './timeline-geometry.ts';
import { bandPixel } from './timeline-hit.ts';
import { edgeCap } from './timeline-paint-cap.ts';

export function paintTimelineBand(
  ctx: CanvasRenderingContext2D,
  style: SlicerStyle,
  slicer: PivotTableTimelineSlicer,
  layout: TimelineLayout,
  zoom: number,
): void {
  // Period-1 labels (years above month blocks), centred per run.
  const period1 = parts(style, 'periodLabel1Style', zoom);
  const period2 = parts(style, 'periodLabel2Style', zoom);
  ctx.font = canvasFont({ font: '9pt Calibri' }, zoom);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = period1.fore || '#000000';
  for (const [index, bucket] of layout.buckets.entries()) {
    if (index < layout.first || index - layout.first > layout.capacity)
      continue;
    const label = layout.period1(bucket);
    if (!label) continue;
    const x = layout.barLeft + (index - layout.first) * layout.blockWidth;
    const previous = layout.buckets[index - 1];
    if (index > layout.first && previous && layout.period1(previous) === label)
      continue;
    ctx.fillText(label, x + 6, PERIOD1_ROW_Y + PERIOD1_ROW_HEIGHT / 2);
  }
  // Block labels above the band + the band itself.
  const selected = parts(style, 'selectedTimeBlockStyle', zoom);
  const unselected = parts(style, 'unselectedTimeBlockStyle', zoom);
  const from = slicer.selectedFrom;
  const to = slicer.selectedTo;
  ctx.save();
  ctx.beginPath();
  ctx.rect(
    layout.barLeft,
    LABEL_ROW_Y - 2,
    layout.barRight - layout.barLeft,
    BAND_TOP - LABEL_ROW_Y + BAND_HEIGHT + 4,
  );
  ctx.clip();
  ctx.font = canvasFont({ font: '8pt Calibri' }, zoom);
  for (const [index, bucket] of layout.buckets.entries()) {
    if (index < layout.first || index - layout.first > layout.capacity)
      continue;
    const x = layout.barLeft + (index - layout.first) * layout.blockWidth;
    const w = layout.blockWidth;
    const isSelected =
      from !== null && to !== null && bucket.end >= from && bucket.start <= to;
    // label row
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = period2.fore || '#000000';
    ctx.globalAlpha = bucket.hasData ? 1 : 0.45;
    ctx.fillText(bucket.label, x + w / 2, LABEL_ROW_Y + LABEL_ROW_HEIGHT / 2);
    ctx.globalAlpha = 1;
    // band row: gradient fill for selected, paler for unselected/no-data
    const kind = isSelected ? selected : unselected;
    ctx.fillStyle = fillStyle(ctx, kind.back, {
      x,
      y: BAND_TOP,
      width: w,
      height: BAND_HEIGHT,
    });
    ctx.fillRect(x, BAND_TOP + 0.5, w, BAND_HEIGHT - 1);
    if (!isSelected) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(x, BAND_TOP + 0.5, w, BAND_HEIGHT - 1);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, BAND_TOP + 1);
    ctx.lineTo(Math.round(x) + 0.5, BAND_TOP + BAND_HEIGHT - 1);
    ctx.stroke();
  }
  const leftX = bandPixel(slicer, layout, 'left');
  const rightX = bandPixel(slicer, layout, 'right');
  if (leftX !== null) edgeCap(ctx, leftX, 'left');
  if (rightX !== null) edgeCap(ctx, rightX, 'right');
  ctx.restore();
}
