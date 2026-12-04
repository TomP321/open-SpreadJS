import type { PivotTableTimelineSlicer } from './pivot-slicer.ts';
import { timelineHitTest } from './timeline-hit.ts';
import { currentBuckets, timelineLayout } from './timeline-layout.ts';
import { startBlockDrag, startHandleDrag } from './timeline-selection-gesture.ts';
import { TimelineLevel, timelineBuckets } from './timeline-calendar.ts';
import type { TimelineBucket } from './timeline-calendar.ts';
import { repaint } from './timeline-dom.ts';
import { clamp } from './types.ts';

export function attach(slicer: PivotTableTimelineSlicer, root: HTMLElement): void {
  root.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    const zoom = slicer._sheet?._view()?.zoom ?? 1;
    const rect = root.getBoundingClientRect();
    const x = (event.clientX - rect.left) / zoom;
    const y = (event.clientY - rect.top) / zoom;
    const handle = (event.target as HTMLElement).dataset?.direction as string | undefined;
    if (handle && slicer.allowResize() && !slicer.disableResizingAndMoving()) return; // the base handlers drive resizing
    const hit = timelineHitTest(slicer, x, y);
    event.stopPropagation();
    const buckets = currentBuckets(slicer);
    if (hit.kind === 'block' && hit.bucket) {
      const layout = timelineLayout(slicer, buckets);
      startBlockDrag(slicer, root, hit, layout, event);
    } else if (hit.kind === 'handle-left' || hit.kind === 'handle-right') {
      startHandleDrag(slicer, root, hit.kind === 'handle-left', event);
    } else if (hit.kind === 'clear' || hit.kind === 'selection') {
      slicer._clearAll();
    } else if (hit.kind === 'level') {
      const order = [TimelineLevel.years, TimelineLevel.quarters, TimelineLevel.months];
      const next = order[(order.indexOf(Number(slicer.level())) + 1) % order.length]!;
      slicer.level(next);
      const full = timelineBuckets(slicer.timelineData?.times ?? [], next);
      if (full.length) { slicer.scrollTime = full[0]!.start; slicer._selectAllExtent(); }
    } else if (hit.kind === 'left') {
      scroll(slicer, buckets, -1);
    } else if (hit.kind === 'right') {
      scroll(slicer, buckets, 1);
    }
    repaint(slicer);
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') slicer.isSelected(false);
  });
}

function scroll(slicer: PivotTableTimelineSlicer, buckets: TimelineBucket[], direction: -1 | 1): void {
  const index = Math.max(0, buckets.findIndex(bucket => bucket.start >= slicer.scrollTime));
  const next = clamp(index + direction, 0, Math.max(0, buckets.length - 1));
  slicer.scrollTime = buckets[next]!.start;
}
