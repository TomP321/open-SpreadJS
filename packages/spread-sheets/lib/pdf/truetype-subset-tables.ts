import {
  Writer,
  readU16,
  type TableRef,
  TAG_HEAD,
  TAG_HHEA,
  TAG_HMTX,
  TAG_LOCA,
  TAG_MAXP,
  TAG_GLYF,
  OPTIONAL_TABLES,
} from './truetype-subset-io.ts';
import { type GlyphRange } from './truetype-subset-glyphs.ts';

export function buildSubsetTables(
  source: Uint8Array,
  view: DataView,
  tables: Map<string, TableRef>,
  head: TableRef,
  hhea: TableRef,
  hmtx: TableRef,
  glyf: TableRef,
  originalNumberOfHMetrics: number,
  newNumGlyphs: number,
  keep: Uint8Array,
  ranges: GlyphRange[],
  buildMaxp: () => Uint8Array,
) {
  // hmtx values for a kept id (the source may collapse trailing advances).
  const advanceOf = (gid: number): number =>
    gid < originalNumberOfHMetrics
      ? readU16(view, hmtx.offset + gid * 4)
      : readU16(view, hmtx.offset + (originalNumberOfHMetrics - 1) * 4);
  const lsbOf = (gid: number): number => {
    if (gid < originalNumberOfHMetrics)
      return readU16(view, hmtx.offset + gid * 4 + 2);
    const at =
      hmtx.offset +
      originalNumberOfHMetrics * 4 +
      (gid - originalNumberOfHMetrics) * 2;
    return at + 2 <= hmtx.offset + hmtx.length ? readU16(view, at) : 0;
  };

  // Assemble the tables.
  const glyfData = new Writer(Math.max(4, glyf.length));
  const locaData = new Writer(newNumGlyphs * 4 + 4);
  locaData.u32(0);
  for (let gid = 0; gid < newNumGlyphs; gid++) {
    if (keep[gid]) {
      const range = ranges[gid]!;
      if (range.end > range.start) {
        glyfData.raw(source.subarray(range.start, range.end));
        glyfData.align();
      }
    }
    locaData.u32(glyfData.position);
  }

  const hmtxData = new Writer(newNumGlyphs * 4);
  for (let gid = 0; gid < newNumGlyphs; gid++) {
    hmtxData.u16(keep[gid] ? advanceOf(gid) : 0);
    hmtxData.u16(keep[gid] ? lsbOf(gid) : 0);
  }

  const headData = new Writer(head.length);
  headData.raw(source.subarray(head.offset, head.offset + head.length));
  const hheaData = new Writer(hhea.length);
  hheaData.raw(source.subarray(hhea.offset, hhea.offset + hhea.length));
  // numberOfHMetrics (u16 at offset 34): every kept id gets an explicit pair.
  const hheaBytes = new Uint8Array(hheaData.take());
  new DataView(
    hheaBytes.buffer,
    hheaBytes.byteOffset,
    hheaBytes.byteLength,
  ).setUint16(34, newNumGlyphs);

  const maxpBytes = buildMaxp();

  const built = new Map<string, Uint8Array>();
  // Force long loca so any glyph data offset stays representable, and start
  // with a zero checkSumAdjustment (finalised with the file's own one below).
  const headBytes = new Uint8Array(headData.take());
  headBytes[50] = 0; // indexToLocFormat = 1 (big-endian int16 at 50)
  headBytes[51] = 1;
  headBytes[8] = headBytes[9] = headBytes[10] = headBytes[11] = 0;
  built.set(TAG_HEAD, headBytes);
  built.set(TAG_HHEA, hheaBytes);
  built.set(TAG_MAXP, maxpBytes);
  built.set(TAG_HMTX, new Uint8Array(hmtxData.take()));
  built.set(TAG_LOCA, new Uint8Array(locaData.take()));
  built.set(TAG_GLYF, new Uint8Array(glyfData.take()));
  for (const tag of OPTIONAL_TABLES) {
    const table = tables.get(tag);
    if (table && table.length > 0)
      built.set(
        tag,
        source.subarray(table.offset, table.offset + table.length),
      );
  }
  return built;
}
