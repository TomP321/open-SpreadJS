/*
 * TrueType (sfnt) font reader for PDF embedding (Task 17).
 *
 * Everything here is written from the public OpenType specification
 * (https://learn.microsoft.com/en-us/typography/opentype/spec/) — the sfnt
 * table directory and the `head`, `hhea`, `hmtx`, `maxp`, `OS/2`, `post`,
 * `name` and `cmap` (formats 4 and 12) tables. Only the metadata the PDF
 * writer needs is parsed: glyph ids for Unicode code points, advance widths,
 * vertical metrics, the bounding box, the italic angle and the PostScript
 * name. The glyph outlines themselves are never touched: the font program is
 * embedded whole (`FontFile2`), so the PDF viewer draws with the very same
 * outlines the browser would.
 */

import {
  type TrueTypeFont,
  type TrueTypeParseOptions,
} from './truetype-types.ts';
export {
  type TrueTypeFont,
  type TrueTypeParseOptions,
  type TrueTypeFace,
} from './truetype-types.ts';
import {
  FontView,
  TAG_HEAD,
  TAG_HHEA,
  TAG_HMTX,
  TAG_MAXP,
  TAG_CMAP,
  type TableRef,
} from './truetype-view.ts';
import { readGlyphLookup } from './truetype-cmap.ts';
import { readFontMetadata } from './truetype-metadata.ts';
import { createBaselineOffset } from './truetype-baseline.ts';
import { readFontDirectory } from './truetype-directory.ts';

/** Locate the tables we need and read the font's metadata. */
export function parseTrueTypeFont(
  bytes: Uint8Array,
  options: TrueTypeParseOptions = {},
): TrueTypeFont {
  if (bytes.length < 12)
    throw new Error('the font data is too short to be a TrueType font');
  const view = new FontView(bytes);
  const tables = readFontDirectory(view, bytes);
  const need = (tag: number, label: string): TableRef => {
    const table = tables.get(tag);
    if (!table) throw new Error(`the font has no ${label} table`);
    return table;
  };

  const head = need(TAG_HEAD, 'head');
  const hhea = need(TAG_HHEA, 'hhea');
  const hmtx = need(TAG_HMTX, 'hmtx');
  const maxp = need(TAG_MAXP, 'maxp');
  const requireCmap = options.requireCmap !== false;
  const cmap = requireCmap ? need(TAG_CMAP, 'cmap') : tables.get(TAG_CMAP);
  if (head.length < 54 || hhea.length < 36 || maxp.length < 6)
    throw new Error('a required table is too small');

  const unitsPerEm = view.u16(head.offset + 18);
  if (unitsPerEm < 16 || unitsPerEm > 16384)
    throw new Error(`head.unitsPerEm is out of range (${unitsPerEm})`);
  const numGlyphs = view.u16(maxp.offset + 4);
  const bbox: [number, number, number, number] = [
    view.i16(head.offset + 36),
    view.i16(head.offset + 38),
    view.i16(head.offset + 40),
    view.i16(head.offset + 42),
  ];
  const ascender = view.i16(hhea.offset + 4);
  const descender = view.i16(hhea.offset + 6);

  // hmtx: `numberOfHMetrics` (advance, lsb) pairs; later glyphs keep the last advance.
  const numberOfHMetrics = Math.min(view.u16(hhea.offset + 34), numGlyphs);
  const advances = new Uint16Array(numGlyphs);
  const metricsEnd = Math.min(
    hmtx.offset + numberOfHMetrics * 4,
    hmtx.offset + hmtx.length,
  );
  let at = hmtx.offset;
  for (let i = 0; i < numberOfHMetrics && at + 2 <= metricsEnd; i++, at += 4)
    advances[i] = view.u16(at);
  for (let i = numberOfHMetrics; i < numGlyphs; i++)
    advances[i] = advances[numberOfHMetrics - 1] ?? 0;

  const glyphOf = readGlyphLookup(view, bytes, cmap, requireCmap);
  const {
    weight,
    os2Italic,
    os2Bold,
    serif,
    capHeight,
    typoAscender,
    typoDescender,
    italicAngle,
    fixedPitch,
    name,
  } = readFontMetadata(view, tables, unitsPerEm, numGlyphs, advances);
  const scaleToEm = (value: number): number =>
    Math.round((value * 1000) / unitsPerEm);
  const baselineOffset = createBaselineOffset(
    typoAscender,
    typoDescender,
    ascender,
    descender,
    unitsPerEm,
  );
  return {
    bytes: new Uint8Array(bytes),
    unitsPerEm,
    ascender,
    descender,
    bbox,
    italicAngle,
    italic: os2Italic || italicAngle < 0,
    bold: os2Bold || weight >= 600,
    serif,
    fixedPitch,
    weight,
    capHeight,
    postScriptName: name,
    glyphCount: numGlyphs,
    glyphId: glyphOf,
    advanceWidth: (gid) => (gid >= 0 && gid < numGlyphs ? advances[gid]! : 0),
    advanceWidthInEm: (gid) =>
      scaleToEm(gid >= 0 && gid < numGlyphs ? advances[gid]! : 0),
    canvasBaselineOffset: baselineOffset,
    typoAscender,
    typoDescender,
  };
}
