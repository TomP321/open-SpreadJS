import {
  TimelineLevel,
  periodOf,
  timelineBuckets,
} from './timeline-calendar.ts';
import type { TimelineBucket } from './timeline-calendar.ts';
import { ltext } from '../../localization.ts';
import type { PivotTableTimelineSlicer } from './pivot-slicer.ts';
import {
  BLOCK_WIDTH,
  SIDE_MARGIN,
  ICON_SIZE,
  SCROLL_TOP,
  SCROLL_BUTTON,
} from './timeline-geometry.ts';

const LEVEL_NAMES: Record<number, string> = {
  [TimelineLevel.years]: 'YEARS',
  [TimelineLevel.quarters]: 'QUARTERS',
  [TimelineLevel.months]: 'MONTHS',
  [TimelineLevel.days]: 'DAYS',
};

const LEVEL_KEYS: Record<number, string> = {
  [TimelineLevel.years]: 'years',
  [TimelineLevel.quarters]: 'quarters',
  [TimelineLevel.months]: 'months',
  [TimelineLevel.days]: 'days',
};

const itext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
): string => ltext(`slicer.${key}`, fallback, ...args);

export interface TimelineLayout {
  showHeader: boolean;
  showLevels: boolean;
  showSelectionLabel: boolean;
  buckets: TimelineBucket[];
  blockWidth: number;
  barLeft: number;
  barRight: number;
  first: number;
  capacity: number;
  levelLabel: { x: number; right: number; text: string };
  selectionLabel: { x: number; text: string };
  clearIcon: { x: number; y: number };
  leftArrow: { x: number; y: number };
  rightArrow: { x: number; y: number };
  period1(b: TimelineBucket): string;
}

export function timelineLayout(
  slicer: PivotTableTimelineSlicer,
  buckets: TimelineBucket[],
): TimelineLayout {
  const width = Number(slicer.width());
  const showHeader = slicer.showHeader() !== false;
  const showLevels = slicer.customProps.showTimeLevel !== false && showHeader;
  const showSelectionLabel =
    slicer.customProps.showSelectionLabel !== false && showHeader;
  const level = Number(slicer.level());
  const blockWidth = BLOCK_WIDTH[level] ?? 52.5;
  const barLeft = SIDE_MARGIN;
  const barRight = width - SIDE_MARGIN;
  const capacity = Math.max(1, Math.floor((barRight - barLeft) / blockWidth));
  let first = 0;
  if (slicer.scrollTime) {
    const index = buckets.findIndex(
      (bucket) => bucket.start >= slicer.scrollTime,
    );
    if (index > 0)
      first = Math.min(index, Math.max(0, buckets.length - capacity));
  }
  return {
    showHeader,
    showLevels,
    showSelectionLabel,
    buckets,
    blockWidth,
    barLeft,
    barRight,
    first,
    capacity,
    levelLabel: {
      x: barLeft,
      right: width - SIDE_MARGIN - 12,
      text: itext(
        `timeline.${LEVEL_KEYS[level] ?? 'years'}`,
        LEVEL_NAMES[level] ?? '',
      ),
    },
    selectionLabel: { x: barLeft, text: selectionText(slicer, buckets) },
    clearIcon: { x: width - SIDE_MARGIN - ICON_SIZE - 2, y: 4 },
    leftArrow: { x: SIDE_MARGIN, y: SCROLL_TOP },
    rightArrow: { x: width - SIDE_MARGIN - SCROLL_BUTTON, y: SCROLL_TOP },
    period1: (bucket) => periodOf(bucket.start, level),
  };
}

function selectionText(
  slicer: PivotTableTimelineSlicer,
  buckets: TimelineBucket[],
): string {
  if (!buckets.length) return '';
  const from = slicer.selectedFrom;
  const to = slicer.selectedTo;
  const full =
    from === null ||
    to === null ||
    (from <= buckets[0]!.start && to >= buckets[buckets.length - 1]!.end);
  if (full) return itext('timeline.allPeriods', 'All Periods');
  const format = (time: number): string => {
    const date = new Date(time);
    return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
  };
  return `${format(from!)} - ${format(to!)}`;
}

export function isTimelineFiltered(slicer: PivotTableTimelineSlicer): boolean {
  const buckets = timelineBuckets(
    slicer.timelineData?.times ?? [],
    Number(slicer.level()),
  );
  if (
    !buckets.length ||
    slicer.selectedFrom === null ||
    slicer.selectedTo === null
  )
    return false;
  return buckets.some(
    (bucket) =>
      bucket.end < slicer.selectedFrom! || bucket.start > slicer.selectedTo!,
  );
}

export function currentBuckets(
  slicer: PivotTableTimelineSlicer,
): TimelineBucket[] {
  return timelineBuckets(
    slicer.timelineData?.times ?? [],
    Number(slicer.level()),
  );
}
