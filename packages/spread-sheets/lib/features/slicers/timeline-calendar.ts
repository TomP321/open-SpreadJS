import { GC } from '../../generated/enums.ts';
import { CultureManager } from '../../culture.ts';

export const TimelineLevel = GC.Spread.Sheets.Slicers.TimelineLevel;

const DAY = 86_400_000;

const DEFAULT_MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

/** Timeline month labels follow the culture's abbreviated month names (en-US: JAN..DEC). */
let monthCacheKey = '';

let monthCache: string[] = DEFAULT_MONTHS;

const MONTHS = (): string[] => {
  const key = `${CultureManager.culture()}#${CultureManager._cultureGeneration()}`;
  if (key === monthCacheKey) return monthCache;
  const names =
    CultureManager.getCultureInfo()?.DateTimeFormat.abbreviatedMonthNames ?? [];
  const labels = names.slice(0, 12).map((name) => String(name).toUpperCase());
  monthCache =
    labels.length === 12 && labels.every((name) => name)
      ? labels
      : DEFAULT_MONTHS;
  monthCacheKey = key;
  return monthCache;
};

export interface TimelineBucket {
  start: number;
  end: number;
  label: string;
  hasData: boolean;
}

function startOfDay(time: number): number {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

/** Bucket start ms of the level containing `time` (local calendar). */
export function bucketStart(time: number, level: number): number {
  const date = new Date(time);
  switch (level) {
    case TimelineLevel.years:
      return new Date(date.getFullYear(), 0, 1).getTime();
    case TimelineLevel.quarters:
      return new Date(
        date.getFullYear(),
        Math.floor(date.getMonth() / 3) * 3,
        1,
      ).getTime();
    case TimelineLevel.months:
      return new Date(date.getFullYear(), date.getMonth(), 1).getTime();
    default:
      return startOfDay(time);
  }
}

/** Next bucket start after `time` (exclusive end of its bucket). */
export function bucketEnd(time: number, level: number): number {
  const date = new Date(bucketStart(time, level));
  switch (level) {
    case TimelineLevel.years:
      return new Date(date.getFullYear() + 1, 0, 1).getTime();
    case TimelineLevel.quarters:
      return new Date(date.getFullYear(), date.getMonth() + 3, 1).getTime();
    case TimelineLevel.months:
      return new Date(date.getFullYear(), date.getMonth() + 1, 1).getTime();
    default:
      return startOfDay(time) + DAY;
  }
}

function bucketLabel(start: number, level: number): string {
  const date = new Date(start);
  switch (level) {
    case TimelineLevel.years:
      return String(date.getFullYear());
    case TimelineLevel.quarters:
      return `Q${Math.floor(date.getMonth() / 3) + 1}`;
    case TimelineLevel.months:
      return MONTHS()[date.getMonth()]!;
    default:
      return String(date.getDate());
  }
}

export function periodOf(start: number, level: number): string {
  const date = new Date(start);
  switch (level) {
    case TimelineLevel.quarters:
    case TimelineLevel.months:
      return String(date.getFullYear());
    case TimelineLevel.days:
      return `${MONTHS()[date.getMonth()]} ${date.getFullYear()}`;
    default:
      return '';
  }
}

/**
 * Full calendar of buckets from the first to the last date of the field
 * (the trial shows empty months too, not only months that have data).
 */
export function timelineBuckets(
  times: number[],
  level: number,
): TimelineBucket[] {
  if (!times.length) return [];
  const out: TimelineBucket[] = [];
  let start = bucketStart(times[0]!, level);
  const last = bucketStart(times[times.length - 1]!, level);
  const data = new Set(times.map((time) => bucketStart(time, level)));
  for (let guard = 0; guard < 100000; guard++) {
    const end = bucketEnd(start, level) - 1;
    out.push({
      start,
      end,
      label: bucketLabel(start, level),
      hasData: data.has(start),
    });
    if (start >= last) break;
    start = bucketEnd(start, level);
  }
  return out;
}
