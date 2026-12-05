import { FontView } from './truetype-view.ts';

/** cmap format 4: segment arrays kept as typed arrays for fast lookups. */
export interface CmapFormat4 {
  end: Uint16Array;
  start: Uint16Array;
  delta: Int16Array;
  rangeOffset: Uint16Array;
  /** Byte offset of the `glyphIdArray` (entries indexed from each rangeOffset). */
  glyphIdBase: number;
}

/** cmap format 12: contiguous code ranges mapping to consecutive glyphs. */
export interface CmapFormat12Group {
  start: number;
  end: number;
  glyph: number;
}

export function parseFormat4(view: FontView, base: number): CmapFormat4 | null {
  const segCount = view.u16(base + 6) / 2;
  if (!Number.isInteger(segCount) || segCount <= 0 || segCount > 0x8000)
    return null;
  const end = new Uint16Array(segCount);
  const start = new Uint16Array(segCount);
  const delta = new Int16Array(segCount);
  const rangeOffset = new Uint16Array(segCount);
  for (let i = 0; i < segCount; i++) end[i] = view.u16(base + 14 + i * 2);
  for (let i = 0; i < segCount; i++)
    start[i] = view.u16(base + 16 + segCount * 2 + i * 2);
  for (let i = 0; i < segCount; i++)
    delta[i] = view.i16(base + 16 + segCount * 4 + i * 2);
  for (let i = 0; i < segCount; i++)
    rangeOffset[i] = view.u16(base + 16 + segCount * 6 + i * 2);
  return {
    end,
    start,
    delta,
    rangeOffset,
    glyphIdBase: base + 16 + segCount * 8,
  };
}

export function lookupFormat4(
  table: CmapFormat4,
  view: FontView,
  code: number,
): number {
  // Binary search the first segment whose endCode is >= code (the last segment
  // always ends at 0xFFFF, so a BMP code point is never out of range).
  let low = 0;
  let high = table.end.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (table.end[mid]! >= code) high = mid;
    else low = mid + 1;
  }
  const segment = low;
  if (code < table.start[segment]!) return 0;
  const rangeOffset = table.rangeOffset[segment]!;
  if (rangeOffset === 0) return (code + table.delta[segment]!) & 0xffff;
  const index = rangeOffset / 2 + (code - table.start[segment]!);
  const entry = table.glyphIdBase + segment * 2 + index * 2;
  const glyph = view.u16(entry);
  return glyph === 0 ? 0 : (glyph + table.delta[segment]!) & 0xffff;
}

export function lookupFormat12(
  groups: CmapFormat12Group[],
  code: number,
): number {
  let low = 0;
  let high = groups.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const group = groups[mid]!;
    if (code < group.start) high = mid - 1;
    else if (code > group.end) low = mid + 1;
    else return group.glyph + (code - group.start);
  }
  return 0;
}
