import type { PivotTableTimelineSlicer } from './pivot-timeline-slicer.ts';
import { TimelineLevel } from './pivot-timeline-defaults.ts';
import { bucketStart, bucketEnd } from './timeline-view.ts';
import type { PivotTimelineState } from './pivot-connection-state.ts';

export function initTimelineExtent(receiver: PivotTableTimelineSlicer): void {
    const times = receiver.timelineData?.times ?? [];
    if (times.length) {
      const months = TimelineLevel.months;
      const from = bucketStart(times[0]!, months);
      const to = bucketEnd(times[times.length - 1]!, months) - 1;
      if (receiver.selectedFrom === null || receiver.selectedTo === null) {
        receiver.selectedFrom = from;
        receiver.selectedTo = to;
      }
      if (!receiver.scrollTime) receiver.scrollTime = from;
    }
  }

export function selectTimelineRange(receiver: PivotTableTimelineSlicer, from: number, to: number): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotTimelineState;
    const times = state.timelineData?.times ?? [];
    if (!times.length) return;
    state.selectedFrom = Math.min(from, to);
    state.selectedTo = Math.max(from, to);
    state.pushSelection();
    state._sheet?._view()?.schedule();
  }

export function clearTimelineRange(receiver: PivotTableTimelineSlicer): void {
    const times = receiver.timelineData?.times ?? [];
    const months = TimelineLevel.months;
    receiver.selectedFrom = times.length ? bucketStart(times[0]!, months) : null;
    receiver.selectedTo = times.length ? bucketEnd(times[times.length - 1]!, months) - 1 : null;
    receiver.timelineData?.select(null, null);
    receiver._sheet?._view()?.schedule();
  }
