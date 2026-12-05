import type { TimelineBucket } from './timeline-calendar.ts';
import type { PivotTableTimelineSlicer } from './pivot-slicer.ts';
import { timelineLayout, currentBuckets } from './timeline-layout.ts';
import type { TimelineLayout } from './timeline-layout.ts';
import {
  ICON_SIZE,
  SELECTION_ROW_Y,
  SELECTION_ROW_HEIGHT,
  SCROLL_TOP,
  SCROLL_HEIGHT,
  SCROLL_BUTTON,
  LABEL_ROW_Y,
  BAND_TOP,
  BAND_HEIGHT,
} from './timeline-geometry.ts';
import { clamp } from './types.ts';

export interface TimelineHit {
  kind:
    | 'block'
    | 'level'
    | 'clear'
    | 'selection'
    | 'left'
    | 'right'
    | 'handle-left'
    | 'handle-right'
    | 'other';
  index: number;
  bucket?: TimelineBucket;
}

export function timelineHitTest(
  slicer: PivotTableTimelineSlicer,
  x: number,
  y: number,
): TimelineHit {
  const layout = timelineLayout(slicer, currentBuckets(slicer));
  if (layout.showHeader) {
    if (
      x >= layout.clearIcon.x &&
      x <= layout.clearIcon.x + ICON_SIZE &&
      y >= layout.clearIcon.y &&
      y <= layout.clearIcon.y + ICON_SIZE
    )
      return { kind: 'clear', index: -1 };
    if (
      layout.showLevels &&
      y >= SELECTION_ROW_Y &&
      y <= SELECTION_ROW_Y + SELECTION_ROW_HEIGHT &&
      x >= layout.levelLabel.right - 90
    )
      return { kind: 'level', index: -1 };
    if (
      layout.showSelectionLabel &&
      y >= SELECTION_ROW_Y &&
      y <= SELECTION_ROW_Y + SELECTION_ROW_HEIGHT &&
      x < layout.levelLabel.right - 90
    )
      return { kind: 'selection', index: -1 };
  }
  if (y >= SCROLL_TOP && y <= SCROLL_TOP + SCROLL_HEIGHT) {
    if (x <= layout.barLeft + SCROLL_BUTTON && layout.first > 0)
      return { kind: 'left', index: -1 };
    if (
      x >= layout.rightArrow.x &&
      layout.first + layout.capacity < layout.buckets.length
    )
      return { kind: 'right', index: -1 };
  }
  if (y >= LABEL_ROW_Y && y <= BAND_TOP + BAND_HEIGHT) {
    if (y >= BAND_TOP) {
      const left = bandPixel(slicer, layout, 'left');
      const right = bandPixel(slicer, layout, 'right');
      if (left !== null && Math.abs(x - left) <= 5)
        return { kind: 'handle-left', index: -1 };
      if (right !== null && Math.abs(x - right) <= 5)
        return { kind: 'handle-right', index: -1 };
    }
    const index =
      layout.first + Math.floor((x - layout.barLeft) / layout.blockWidth);
    const bucket = layout.buckets[index];
    if (bucket && x >= layout.barLeft && x <= layout.barRight)
      return { kind: 'block', index, bucket };
  }
  return { kind: 'other', index: -1 };
}

/** Screen x of a selection edge inside the band (null when out of range). */
export function bandPixel(
  slicer: PivotTableTimelineSlicer,
  layout: TimelineLayout,
  edge: 'left' | 'right',
): number | null {
  const from = slicer.selectedFrom;
  const to = slicer.selectedTo;
  if (from === null || to === null) return null;
  for (const [index, bucket] of layout.buckets.entries()) {
    if (index < layout.first || index - layout.first > layout.capacity)
      continue;
    const x = layout.barLeft + (index - layout.first) * layout.blockWidth;
    const span = Math.max(1, bucket.end - bucket.start);
    if (edge === 'left' && bucket.start <= from && bucket.end >= from)
      return clamp(
        x + ((from - bucket.start) / span) * layout.blockWidth,
        layout.barLeft,
        layout.barRight,
      );
    if (edge === 'right' && bucket.start <= to && bucket.end >= to)
      return clamp(
        x + ((to + 1 - bucket.start) / span) * layout.blockWidth,
        layout.barLeft,
        layout.barRight,
      );
  }
  return null;
}
