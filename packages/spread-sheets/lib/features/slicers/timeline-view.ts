/**
 * Pivot timeline view (TASK 42 item 4): DOM panel + canvas for the
 * `PivotTableTimelineSlicer`, its bucket layout, painting and pointer
 * interaction. All glyphs and geometry are our own vector code, laid out to
 * match the trial's structure (black-box screenshot observation only):
 *   header (caption + clear funnel), an "All Periods" / "<LEVEL> ▾" row, the
 *   period-of-year label row, the month label row, the block bar with dark
 *   edge caps, and a bottom scrollbar strip. Geometry numbers measured from
 *   trial screenshots at 100% zoom (345x145 default widget).
 */
export type { TimelineBucket } from './timeline-calendar.ts';
export type { TimelineLayout } from './timeline-layout.ts';
export { bucketStart } from './timeline-calendar.ts';
export { bucketEnd } from './timeline-calendar.ts';
export { timelineBuckets } from './timeline-calendar.ts';
export { timelineLayout } from './timeline-layout.ts';
export { isTimelineFiltered } from './timeline-layout.ts';
export type { TimelineHit } from './timeline-hit.ts';
export { timelineHitTest } from './timeline-hit.ts';
export type { TimelinePaintState } from './timeline-paint.ts';
export { paintTimeline } from './timeline-paint.ts';
export type { TimelineView } from './timeline-dom.ts';
export { renderTimelineView } from './timeline-dom.ts';
