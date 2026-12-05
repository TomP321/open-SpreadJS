import type { TimescaleTier } from '../appearance.ts';

/** `true` when `day` (a 00:00 date) starts a tick of the tier's unit, at `count` units each. */
export function isTierTick(
  day: Date,
  unit: number | undefined,
  count = 1,
): boolean {
  if (count > 1) return false; // handled by tierTickIndexes; a single day is never skipped here
  if (unit === undefined) return false;
  if (unit >= 7) return true;
  const dom = day.getDate();
  const month = day.getMonth();
  switch (unit) {
    case 6:
      return day.getDay() === 0;
    case 5:
      return dom === 1 || dom === 11 || dom === 21;
    case 4:
      return dom === 1;
    case 3:
      return dom === 1 && month % 3 === 0;
    case 2:
      return dom === 1 && month % 6 === 0;
    default:
      return dom === 1 && month === 0;
  }
}

/**
 * Column indexes of the tier's tick boundaries in `[fromIndex, toIndex]` (day columns relative to
 * the chart origin). With `count > 1` every count-th boundary is kept, counting from the origin.
 */
export function tierTickIndexes(
  dayAt: (i: number) => Date,
  fromIndex: number,
  toIndex: number,
  tier: TimescaleTier,
): number[] {
  const unit = tier.unit;
  if (unit === undefined || unit >= 7) {
    // Every day column is a boundary; only `count` grouping needs filtering.
    const out: number[] = [];
    for (let i = fromIndex; i <= toIndex; i++)
      if ((i - fromIndex) % Math.max(1, tier.count) === 0) out.push(i);
    return out;
  }
  const out: number[] = [];
  let seen = 0;
  for (let i = fromIndex; i <= toIndex; i++) {
    if (!isTierTick(dayAt(i), unit, 1)) continue;
    if (seen % Math.max(1, tier.count) === 0) out.push(i);
    seen++;
  }
  if (tier.count > 1 && out.length === 0) {
    // No boundary in the window (a period longer than the viewport): label the origin day.
    out.push(fromIndex);
  }
  return out;
}
