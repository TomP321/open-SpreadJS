import type { NumberGroupSpec, DerivedColumn } from './grouping-model.ts';
import { escapeLabel } from './grouping-label.ts';
/**
 * Number grouping of the origin column in place (the trial keeps the field
 * name and replaces its items). Cache labels include one bucket beyond
 * `end` plus a `>hi` tail; the display list ends at `>(end + 1)`.
 */
export function buildNumberGroups(values: unknown[], spec: NumberGroupSpec): DerivedColumn & { cacheItems: string[] } {
  let min = Infinity, max = -Infinity;
  for (const value of values) {
    if (typeof value !== 'number') continue;
    if (value < min) min = value;
    if (value > max) max = value;
  }
  const by = Math.abs(Number(spec.by)) || 1;
  const start = Number.isFinite(spec.start as number) ? Math.trunc(spec.start as number) : Math.floor(min / by) * by;
  const end = Number.isFinite(spec.end as number) ? Math.trunc(spec.end as number) : Math.floor(max / by) * by + by - 1;
  const displayItems: string[] = [`<${start}`];
  const bucketLo: number[] = [];
  const bucketHi: number[] = [];
  for (let lo = start; lo <= end; lo += by) {
    displayItems.push(`${lo}-${lo + by - 1}`);
    bucketLo.push(lo);
    bucketHi.push(lo + by - 1);
  }
  displayItems.push(`>${end + 1}`);
  // cache labels: one extra bucket and a `>lastHi+1` tail
  const cacheItems: string[] = [escapeLabel(`<${start}`)];
  const cacheLo: number[] = [];
  const cacheHi: number[] = [];
  for (let lo = start; lo <= end + by; lo += by) {
    cacheItems.push(escapeLabel(`${lo}-${lo + by - 1}`));
    cacheLo.push(lo);
    cacheHi.push(lo + by - 1);
  }
  cacheItems.push(escapeLabel(`>${(cacheHi[cacheHi.length - 1] ?? end) + 1}`));
  const bucketOf = (value: number, lo: number[], hi: number[]): number => {
    if (value < start) return 0;
    for (let i = 0; i < lo.length; i++) if (value >= lo[i]! && value <= hi[i]!) return i + 1;
    return lo.length + 1;
  };
  const column = values.map(value => {
    if (typeof value !== 'number') return null;
    const cacheIndex = bucketOf(value, cacheLo, cacheHi);
    // map the cache bucket onto the display item list
    if (cacheIndex === 0) return `<${start}`;
    if (cacheIndex > cacheLo.length) return `>${end + 1}`;
    const bucketStart = cacheLo[cacheIndex - 1]!;
    const position = bucketLo.indexOf(bucketStart);
    if (position >= 0 && position < bucketLo.length) return displayItems[position + 1]!;
    return `>${end + 1}`;
  });
  const fieldGroup: Record<string, unknown> = {
    startNum: start,
    endNum: end,
    autoStart: !Number.isFinite(spec.start as number),
    autoEnd: !Number.isFinite(spec.end as number),
    groupInterval: by,
    base: 1,
    hasRangeGroup: true,
    groupItems: cacheItems.map(label => ({ type: 's', value: label })),
  };
  return { column, items: displayItems, fieldGroup, cacheItems };
}
