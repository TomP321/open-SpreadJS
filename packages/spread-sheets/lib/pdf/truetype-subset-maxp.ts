import { Writer, readU16, type TableRef } from './truetype-subset-io.ts';
import { type GlyphInfo } from './truetype-subset-glyphs.ts';

export function prepareMaxp(
  view: DataView,
  maxp: TableRef,
  sourceMaxpVersion: number,
  numGlyphs: number,
  newNumGlyphs: number,
  keep: Uint8Array,
  info: (gid: number) => GlyphInfo | null,
) {
  // maxp v1.0 metrics over the kept glyphs; composites aggregate recursively.
  let maxPoints = 0;
  let maxContours = 0;
  let maxCompositePoints = 0;
  let maxCompositeContours = 0;
  let maxComponentElements = 0;
  let maxComponentDepth = 0;
  let maxSizeOfInstructions = 0;
  const aggregate = new Map<
    number,
    { points: number; contours: number; depth: number }
  >();
  const totalOf = (
    gid: number,
    path: Set<number>,
  ): { points: number; contours: number; depth: number } => {
    const cached = aggregate.get(gid);
    if (cached) return cached;
    const glyph = info(gid);
    const result = { points: 0, contours: 0, depth: 0 };
    if (glyph && !path.has(gid)) {
      path.add(gid);
      if (glyph.components.length) {
        let depth = 0;
        for (const component of glyph.components) {
          const sub =
            component < numGlyphs
              ? totalOf(component, path)
              : { points: 0, contours: 0, depth: 0 };
          result.points += sub.points;
          result.contours += sub.contours;
          depth = Math.max(depth, sub.depth);
        }
        result.depth = depth + 1;
      } else {
        result.points = glyph.points;
        result.contours = glyph.contours;
      }
      path.delete(gid);
    }
    aggregate.set(gid, result);
    return result;
  };
  for (let gid = 0; gid < newNumGlyphs; gid++) {
    const glyph = info(gid);
    if (glyph)
      maxSizeOfInstructions = Math.max(
        maxSizeOfInstructions,
        glyph.instructions,
      );
    if (!keep[gid] || !glyph) continue;
    if (glyph.components.length) {
      const total = totalOf(gid, new Set());
      maxCompositePoints = Math.max(maxCompositePoints, total.points);
      maxCompositeContours = Math.max(maxCompositeContours, total.contours);
      maxComponentElements = Math.max(
        maxComponentElements,
        glyph.components.length,
      );
      maxComponentDepth = Math.max(maxComponentDepth, total.depth);
    } else {
      maxPoints = Math.max(maxPoints, glyph.points);
      maxContours = Math.max(maxContours, glyph.contours);
    }
  }

  return () => {
    const maxpData = new Writer(32);
    maxpData.u32(0x00010000); // version 1.0
    maxpData.u16(newNumGlyphs);
    maxpData.u16(maxPoints);
    maxpData.u16(maxContours);
    maxpData.u16(maxCompositePoints);
    maxpData.u16(maxCompositeContours);
    maxpData.u16(
      sourceMaxpVersion >= 0x00010000 && maxp.length >= 32
        ? readU16(view, maxp.offset + 14)
        : 1,
    ); // maxZones
    maxpData.u16(
      sourceMaxpVersion >= 0x00010000 && maxp.length >= 32
        ? readU16(view, maxp.offset + 16)
        : 0,
    ); // maxTwilightPoints
    maxpData.u16(
      sourceMaxpVersion >= 0x00010000 && maxp.length >= 32
        ? readU16(view, maxp.offset + 18)
        : 0,
    ); // maxStorage
    maxpData.u16(
      sourceMaxpVersion >= 0x00010000 && maxp.length >= 32
        ? readU16(view, maxp.offset + 20)
        : 0,
    ); // maxFunctionDefs
    maxpData.u16(
      sourceMaxpVersion >= 0x00010000 && maxp.length >= 32
        ? readU16(view, maxp.offset + 22)
        : 0,
    ); // maxInstructionDefs
    maxpData.u16(
      sourceMaxpVersion >= 0x00010000 && maxp.length >= 32
        ? readU16(view, maxp.offset + 24)
        : 0,
    ); // maxStackElements
    maxpData.u16(maxSizeOfInstructions);
    maxpData.u16(maxComponentElements);
    maxpData.u16(maxComponentDepth);
    return new Uint8Array(maxpData.take());
  };
}
