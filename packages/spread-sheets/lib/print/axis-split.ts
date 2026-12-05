export interface AxisSplit {
  starts: number[];
  ends: number[];
  contentSizes: number[];
}

/** Split one axis of the print range into pages given the page size. */
export function splitAxis(
  layout: { getSize(i: number): number; isVisible(i: number): boolean },
  start: number,
  end: number,
  manualBreaks: (i: number) => boolean,
  available: number,
  scale: number,
): AxisSplit {
  const starts: number[] = [];
  const ends: number[] = [];
  const contentSizes: number[] = [];
  let pageStart = start;
  let used = 0;
  let pendingBreak = false;
  for (let i = start; i <= end; i++) {
    if (!layout.isVisible(i)) continue;
    const size = layout.getSize(i) * scale;
    const force = used > 0 && (pendingBreak || used + size > available + 0.5);
    if (force) {
      starts.push(pageStart);
      ends.push(i - 1);
      contentSizes.push(used);
      pageStart = i;
      used = 0;
    }
    used += size;
    pendingBreak = i + 1 <= end && manualBreaks(i + 1);
  }
  starts.push(pageStart);
  ends.push(end);
  contentSizes.push(used);
  return { starts, ends, contentSizes };
}

export function sumRange(
  layout: { getSize(i: number): number; isVisible(i: number): boolean },
  start: number,
  end: number,
): number {
  let total = 0;
  for (let i = start; i <= end; i++)
    if (layout.isVisible(i)) total += layout.getSize(i);
  return total;
}
