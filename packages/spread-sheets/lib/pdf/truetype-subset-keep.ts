import { type TableRef } from './truetype-subset-io.ts';
import {
  analyzeGlyph,
  type GlyphInfo,
  type GlyphRange,
} from './truetype-subset-glyphs.ts';

export function selectGlyphs(
  view: DataView,
  glyf: TableRef,
  numGlyphs: number,
  ranges: GlyphRange[],
  usedGlyphs: Iterable<number>,
) {
  const infoOf = new Array<GlyphInfo | null>(numGlyphs);
  const info = (gid: number): GlyphInfo | null => {
    if (gid < 0 || gid >= numGlyphs) return null;
    if (infoOf[gid] === undefined) {
      const range = ranges[gid]!;
      infoOf[gid] =
        range.end > glyf.offset + glyf.length || range.start < glyf.offset
          ? null
          : analyzeGlyph(view, range);
    }
    return infoOf[gid];
  };

  // Transitive closure of the requested glyphs over composite components.
  // Ids that are not kept become empty loca slots below the highest kept one
  // (including `.notdef`, which no PDF run ever references).
  const keep = new Uint8Array(numGlyphs);
  const queue: number[] = [];
  for (const gid of usedGlyphs) {
    if (gid > 0 && gid < numGlyphs && !keep[gid]) queue.push(gid);
  }
  while (queue.length) {
    const gid = queue.pop()!;
    if (keep[gid]) continue;
    keep[gid] = 1;
    const glyph = info(gid);
    if (!glyph) return null; // an unparseable used glyph: embed the whole font
    for (const component of glyph.components) {
      if (component > 0 && component < numGlyphs && !keep[component])
        queue.push(component);
    }
  }
  let maxGid = 0;
  for (let gid = 0; gid < numGlyphs; gid++) {
    if (keep[gid] && gid > maxGid) maxGid = gid;
  }
  const newNumGlyphs = maxGid + 1;
  return { info, keep, newNumGlyphs };
}
