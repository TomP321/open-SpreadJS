import type { SlicerStyle } from './styles.ts';
import type { PivotTableTimelineSlicer } from './pivot-slicer.ts';
import { timelineLayout, currentBuckets } from './timeline-layout.ts';
import { parts } from './timeline-paint-style.ts';
import { fillStyle } from './paint.ts';
import { paintTimelineHeader } from './timeline-paint-header.ts';
import { paintTimelineBand } from './timeline-paint-band.ts';
import { paintTimelineScrollbar } from './timeline-paint-scroll.ts';

export interface TimelinePaintState {
  zoom: number;
  width: number;
  height: number;
  selected: boolean;
}

export function paintTimeline(
  ctx: CanvasRenderingContext2D,
  style: SlicerStyle,
  slicer: PivotTableTimelineSlicer,
  state: TimelinePaintState,
): void {
  const { zoom, width, height } = state;
  const layout = timelineLayout(slicer, currentBuckets(slicer));
  const whole = parts(style, 'wholeSlicerStyle', zoom);
  ctx.save();
  ctx.fillStyle = fillStyle(ctx, whole.back, { x: 0, y: 0, width, height });
  ctx.fillRect(0, 0, width, height);
  paintTimelineHeader(ctx, style, slicer, layout, zoom, width);
  paintTimelineBand(ctx, style, slicer, layout, zoom);
  paintTimelineScrollbar(ctx, layout);
  if (state.selected) {
    ctx.strokeStyle = '#4472c4';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, width - 1, height - 1);
    ctx.strokeStyle = '#a8c4e4';
    ctx.strokeRect(1.5, 1.5, width - 3, height - 3);
  } else {
    ctx.strokeStyle = '#969696';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, width - 1, height - 1);
  }
  ctx.restore();
}
