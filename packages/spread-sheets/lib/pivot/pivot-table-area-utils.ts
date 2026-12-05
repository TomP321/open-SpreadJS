import type { IPivotArea } from './types.ts';
import { Range } from '../primitives.ts';
/** Maps a `getStyle`/`setStyle` pivot area to the theme slot it selects. */
export function slotForArea(area: IPivotArea): string | undefined {
  if (!area) return undefined;
  if (area.grandRow) return 'grandTotalRowStyle';
  if (area.grandCol) return 'grandTotalColumnStyle';
  if (area.type === 5) return 'firstHeaderCellStyle';
  if (area.type === 7) return 'headerRowStyle';
  if (area.type === 1) return undefined;
  if (area.fieldName) return 'wholeTableStyle';
  if (area.type === 0 || area.type === undefined) return 'wholeTableStyle';
  return undefined;
}

/**
 * One `IPivotArea` argument as the list of area descriptors it carries. The public type is a
 * single descriptor, but the trial accepts (and serializes) ARRAYS — `setStyle([{...}], style)`
 * and `styles[i].pivotArea === {"0": {...}}` — so both shapes are normalized here (TASK 116).
 */
export function areaParts(area: unknown): unknown[] {
  if (!area) return [];
  if (Array.isArray(area)) return area;
  if (typeof area === 'object') {
    const entries = Object.entries(area);
    if (entries.length && entries.every(([key]) => /^\d+$/.test(key)))
      return entries.map(([, value]) => value);
  }
  return [area];
}

/** Stable serialization key for the given pivot area (TASK 46 rule matching). */
export function stableAreaKey(area: unknown): string {
  const walk = (value: unknown): unknown =>
    value && typeof value === 'object'
      ? Object.fromEntries(
          Object.entries(value)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([k, v]) => [k, walk(v)]),
        )
      : value;
  return JSON.stringify(walk(area ?? null));
}

export function mergeRanges(ranges: Range[]): Range[] {
  const merged: Range[] = [];
  for (const range of ranges) {
    const hit = merged.find(
      (other) =>
        (other.row === range.row && other.col + other.colCount === range.col) ||
        (other.row === range.row && other.col - other.colCount === range.col),
    );
    if (hit && hit.row === range.row) {
      if (hit.col + hit.colCount === range.col) hit.colCount++;
      else {
        hit.col = range.col;
        hit.colCount++;
      }
    } else
      merged.push(
        new Range(range.row, range.col, range.rowCount, range.colCount),
      );
  }
  return merged;
}
