import type { JsonRecord } from './types.ts';
import { metaFor, GroupType } from './types.ts';
import { ACCENT_SOLID } from './defaults.ts';
import { parseRanges } from './refs.ts';

function seriesSpPr(
  chartType: number,
  index: number,
  withStyle: boolean,
): JsonRecord | null {
  const meta = metaFor(chartType);
  const fill = ACCENT_SOLID(index + 1);
  if (meta.pieFamily)
    return { ln: { solidFill: { srgbClr: { val: [255, 255, 255] } }, w: 2 } };
  // Stock series carry only the solidFill (trial): the glyph paints itself.
  if (meta.group === GroupType.stock)
    return withStyle ? { solidFill: fill } : null;
  if (meta.group === GroupType.radar) {
    const w = meta.radarStyle === 2 ? 0 : 2;
    return withStyle ? { solidFill: fill, ln: { w } } : { ln: { w } };
  }
  if (meta.lineSeries)
    return withStyle ? { solidFill: fill, ln: { w: 2 } } : { ln: { w: 2 } };
  if (meta.group === GroupType.scatter) {
    // Trial: line-drawing scatter variants keep a solid `ln {w:2}`, the
    // markers-only type writes `ln {noFill:true, w:2}`.
    const ln = meta.scatterLines ? { w: 2 } : { noFill: true, w: 2 };
    return withStyle ? { solidFill: fill, ln } : { ln };
  }
  return withStyle ? { solidFill: fill } : null;
}

function pointCountOf(ref: string): number {
  const rect = parseRanges(ref)[0];
  return rect ? Math.max(1, rect.rowCount * rect.colCount) : 1;
}

function literalPoints(ref: string, value: number): string[] {
  return Array.from({ length: pointCountOf(ref) }, () => String(value));
}

export function buildSeries(
  chartType: number,
  refs: JsonRecord[],
  startIdx: number,
  withStyle = true,
): JsonRecord[] {
  const meta = metaFor(chartType);
  return refs.map((ref, position) => {
    const idx = startIdx + position;
    const ser: JsonRecord = { seriesType: meta.seriesType, idx, order: idx };
    // Headless series (trial `headless2` probe): no `tx`, no `cat` - only the full-row `val`.
    if (ref.name) ser.tx = { strRef: { f: ref.name } };
    const spPr = seriesSpPr(chartType, idx, withStyle);
    if (spPr) ser.spPr = spPr;
    if (meta.group === GroupType.scatter) {
      // Trial (TASK 75): an empty category reference omits `xVal` entirely.
      if (ref.category)
        ser.xVal = {
          numRef: { f: ref.category, numCache: { formatCode: 'General' } },
        };
      ser.yVal = {
        numRef: { f: ref.value, numCache: { formatCode: 'General' } },
      };
      if (meta.smooth !== undefined) ser.smooth = meta.smooth;
      if (meta.marker) ser.marker = { ...meta.marker };
    } else if (meta.group === GroupType.bubble) {
      // Trial (TASK 75): like scatter, an empty category reference omits `xVal`.
      if (ref.category)
        ser.xVal = {
          numRef: { f: ref.category, numCache: { formatCode: 'General' } },
        };
      ser.yVal = {
        numRef: { f: ref.value, numCache: { formatCode: 'General' } },
      };
      ser.bubbleSize = ref.size
        ? { numRef: { f: ref.size, numCache: { formatCode: 'General' } } }
        : {
            numLit: {
              formatCode: 'General',
              ptCount: pointCountOf(ref.value),
              pt: literalPoints(ref.value, 1),
            },
          };
      ser.bubble3D = false;
    } else {
      if (ref.category) ser.cat = { strRef: { f: ref.category } };
      ser.val = {
        numRef: { f: ref.value, numCache: { formatCode: 'General' } },
      };
      if (meta.smooth !== undefined) ser.smooth = meta.smooth;
      if (meta.marker) ser.marker = { ...meta.marker };
    }
    if (meta.group === GroupType.bar) {
      if (meta.barDir === 1) ser.invertIfNegative = false;
      ser.shape = 2;
    }
    if (meta.pieFamily) ser.explosion = 0;
    return ser;
  });
}
