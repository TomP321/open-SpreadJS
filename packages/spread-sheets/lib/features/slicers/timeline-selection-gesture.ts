import type { PivotTableTimelineSlicer } from './pivot-slicer.ts';
import type { TimelineHit } from './timeline-hit.ts';
import { currentBuckets, timelineLayout } from './timeline-layout.ts';
import type { TimelineLayout } from './timeline-layout.ts';
import { clamp } from './types.ts';
import { repaint } from './timeline-dom.ts';

export function startBlockDrag(
  slicer: PivotTableTimelineSlicer,
  root: HTMLElement,
  hit: TimelineHit,
  layout: TimelineLayout,
  event: PointerEvent,
): void {
  const zoom = slicer._sheet?._view()?.zoom ?? 1;
  const index = hit.index;
  let last = index;
  const bucketAt = (x: number): number => {
    const raw =
      layout.first + Math.floor((x - layout.barLeft) / layout.blockWidth);
    return clamp(raw, 0, layout.buckets.length - 1);
  };
  const apply = (end: number): void => {
    const a = layout.buckets[Math.min(index, end)]!;
    const b = layout.buckets[Math.max(index, end)]!;
    slicer._selectRange(a.start, b.end);
  };
  apply(index);
  const move = (e: PointerEvent): void => {
    const rect = root.getBoundingClientRect();
    const at = bucketAt((e.clientX - rect.left) / zoom);
    if (at !== last) {
      last = at;
      apply(at);
      repaint(slicer);
    }
  };
  const up = (): void => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    repaint(slicer);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  void event;
}

export function startHandleDrag(
  slicer: PivotTableTimelineSlicer,
  root: HTMLElement,
  left: boolean,
  event: PointerEvent,
): void {
  const buckets = currentBuckets(slicer);
  const move = (e: PointerEvent): void => {
    const rect = root.getBoundingClientRect();
    const layout = timelineLayout(slicer, buckets);
    const raw =
      layout.first +
      Math.floor((e.clientX - rect.left - layout.barLeft) / layout.blockWidth);
    const index = clamp(raw, 0, buckets.length - 1);
    const bucket = buckets[index]!;
    if (left)
      slicer._selectRange(
        bucket.start,
        Math.max(slicer.selectedTo ?? bucket.end, bucket.end),
      );
    else
      slicer._selectRange(
        Math.min(slicer.selectedFrom ?? bucket.start, bucket.start),
        bucket.end,
      );
    repaint(slicer);
  };
  const up = (): void => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    repaint(slicer);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  void event;
}
