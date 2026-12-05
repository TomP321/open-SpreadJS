/*
 * TrueType subsetting for embedded PDF fonts (Task 22 / PDF-1).
 *
 * `parseTrueTypeFont` gives the writer the metadata it needs, but embedding the
 * whole program made the Calibri oracle export ~860 KB even though the sheet
 * prints only a few dozen glyphs. This module rebuilds the sfnt from the
 * public OpenType specification (https://learn.microsoft.com/en-us/typography/
 * opentype/spec/) with only the tables a PDF `Identity-H` viewer needs:
 *
 *   head  copied (its checkSumAdjustment is recomputed for the new file)
 *   hhea  copied, `numberOfHMetrics` updated
 *   maxp  rebuilt (version 1.0 with the metrics of the kept glyphs)
 *   hmtx  one explicit (advance, lsb) pair per kept glyph id
 *   loca  rebuilt in long format
 *   glyf  the kept glyph programs verbatim, unused ids padded to empty
 *   cvt / fpgm / prep  copied when the source font has them
 *
 * `cmap`, `name`, `OS/2`, `post`, `kern` and friends are dropped: the PDF
 * selects glyphs by id through `/CIDToGIDMap /Identity`, carries the text
 * mapping in its own ToUnicode CMap and the font descriptor in its /W array,
 * so nothing in the document reads those tables.
 *
 * Glyph ids are kept STABLE: `numGlyphs` shrinks to `max(used) + 1` and any id
 * below that which is not used gets a zero-length entry in `loca`, so every
 * `Tj` hex string, `/W` entry and ToUnicode code the writer already emitted
 * stays valid without a remap. Composite glyphs are included transitively:
 * the components a used composite references are subset-in too (with their
 * own ids, so the references keep resolving).
 */
import type { TrueTypeFont } from './truetype.ts';
import {
  readDirectory,
  readU16,
  readI16,
  readU32,
  type TableRef,
  TAG_HEAD,
  TAG_HHEA,
  TAG_HMTX,
  TAG_LOCA,
  TAG_MAXP,
  TAG_GLYF,
} from './truetype-subset-io.ts';
import { readLoca, type GlyphRange } from './truetype-subset-glyphs.ts';
import { selectGlyphs } from './truetype-subset-keep.ts';
import { prepareMaxp } from './truetype-subset-maxp.ts';
import { buildSubsetTables } from './truetype-subset-tables.ts';
import { serializeSubset } from './truetype-subset-serialize.ts';
export { subsetFontTag } from './truetype-subset-tag.ts';

/**
 * Rebuild `font`'s program containing only `usedGlyphs` (plus `.notdef` and,
 * transitively, the components of every kept composite). Glyph ids stay
 * stable. Returns null when the font cannot be subset (the caller then embeds
 * the whole program, exactly as before this feature existed).
 */
export function subsetTrueTypeFont(
  font: TrueTypeFont,
  usedGlyphs: Iterable<number>,
): Uint8Array | null {
  const source = font.bytes;
  let tables: Map<string, TableRef>;
  try {
    tables = readDirectory(source);
  } catch {
    return null;
  }
  const view = new DataView(
    source.buffer,
    source.byteOffset,
    source.byteLength,
  );
  const head = tables.get(TAG_HEAD);
  const hhea = tables.get(TAG_HHEA);
  const hmtx = tables.get(TAG_HMTX);
  const maxp = tables.get(TAG_MAXP);
  const loca = tables.get(TAG_LOCA);
  const glyf = tables.get(TAG_GLYF);
  if (!head || !hhea || !hmtx || !maxp || !loca || !glyf) return null;
  if (head.length < 54 || maxp.length < 6 || hhea.length < 36) return null;
  const numGlyphs = readU16(view, maxp.offset + 4);
  const indexToLocFormat = readI16(view, head.offset + 50);
  if (indexToLocFormat !== 0 && indexToLocFormat !== 1) return null;
  const sourceMaxpVersion = readU32(view, maxp.offset);
  const originalNumberOfHMetrics = Math.min(
    readU16(view, hhea.offset + 34),
    numGlyphs,
  );

  let ranges: GlyphRange[];
  try {
    ranges = readLoca(view, loca, glyf, numGlyphs, indexToLocFormat === 1);
  } catch {
    return null;
  }
  const selected = selectGlyphs(view, glyf, numGlyphs, ranges, usedGlyphs);
  if (!selected) return null;
  const { info, keep, newNumGlyphs } = selected;
  if (
    originalNumberOfHMetrics < 1 ||
    originalNumberOfHMetrics * 4 > hmtx.length
  )
    return null;
  const buildMaxp = prepareMaxp(
    view,
    maxp,
    sourceMaxpVersion,
    numGlyphs,
    newNumGlyphs,
    keep,
    info,
  );
  const built = buildSubsetTables(
    source,
    view,
    tables,
    head,
    hhea,
    hmtx,
    glyf,
    originalNumberOfHMetrics,
    newNumGlyphs,
    keep,
    ranges,
    buildMaxp,
  );
  return serializeSubset(built);
}
