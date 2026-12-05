/** The four faces of one font family, as `PDFFontsManager.registerFont` takes them. */
export type TrueTypeFace = 'normal' | 'bold' | 'italic' | 'boldItalic';

/** A parsed TrueType font (immutable after `parseTrueTypeFont`). */
export interface TrueTypeFont {
  /** The complete font program; embedded as `/FontFile2`. */
  readonly bytes: Uint8Array;
  /** `head.unitsPerEm`. */
  readonly unitsPerEm: number;
  /** `hhea.ascender` in font units. */
  readonly ascender: number;
  /** `hhea.descender` in font units (negative). */
  readonly descender: number;
  /** `OS/2.sTypoAscender` in font units, 0 when the font has no OS/2. */
  readonly typoAscender: number;
  /** `OS/2.sTypoDescender` in font units (negative), 0 when no OS/2. */
  readonly typoDescender: number;
  /**
   * Offset in px from a canvas `fillText` `y` down to the alphabetic baseline,
   * exactly as Blink's `TextMetrics::GetFontBaseline` computes it for the
   * `top` / `middle` / `bottom` `textBaseline` values.
   */
  canvasBaselineOffset(
    sizePx: number,
    kind: 'top' | 'middle' | 'bottom',
  ): number;
  /** `head` bounding box `[xMin, yMin, xMax, yMax]` in font units. */
  readonly bbox: readonly [number, number, number, number];
  /** `post.italicAngle`; negative for slanted faces. */
  readonly italicAngle: number;
  /** Italic/slant face flag from `post` or the `OS/2` selection bits. */
  readonly italic: boolean;
  /** Bold face flag from `OS/2.fsSelection` / `usWeightClass`. */
  readonly bold: boolean;
  /** `OS/2.sFamilyClass` says a serif design. */
  readonly serif: boolean;
  /** `post.isFixedPitch` or a uniform `hmtx` advance. */
  readonly fixedPitch: boolean;
  /** `OS/2.usWeightClass` (400 normal, 700 bold), 400 when no OS/2. */
  readonly weight: number;
  /** `OS/2.usCapHeight` in font units, 0 when the font has none. */
  readonly capHeight: number;
  /** `name` table id 6 (PostScript name), or a synthesized one. */
  readonly postScriptName: string;
  /** Total glyphs (`maxp.numGlyphs`). */
  readonly glyphCount: number;
  /** Glyph id for a Unicode code point, 0 (`.notdef`) when the font lacks it. */
  glyphId(codePoint: number): number;
  /** `hmtx` advance width of a glyph id in font units. */
  advanceWidth(glyph: number): number;
  /** `hmtx` advance of a glyph id in 1/1000 em, rounded like PDF `/W` wants it. */
  advanceWidthInEm(glyph: number): number;
}

/** Options of `parseTrueTypeFont`. */
export interface TrueTypeParseOptions {
  /**
   * False to accept a font without a `cmap` (a PDF subset has none: glyph ids
   * come from the document, not the font). `glyphId()` then always returns 0.
   * Defaults to true — a registered font must map Unicode to glyphs.
   */
  requireCmap?: boolean;
}
