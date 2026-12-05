import {
  readU16,
  readI16,
  readU32,
  type TableRef,
} from './truetype-subset-io.ts';

/** glyf composite flags (OpenType spec, `Glyph Table`). */
const COMP_ARG_1_AND_2_ARE_WORDS = 0x0001;
const COMP_WE_HAVE_A_SCALE = 0x0008;
const COMP_MORE_COMPONENTS = 0x0020;
const COMP_WE_HAVE_AN_X_AND_Y_SCALE = 0x0040;
const COMP_WE_HAVE_A_TWO_BY_TWO = 0x0080;

/** The subset's metadata parsed off one glyph program; null when unparseable. */
export interface GlyphInfo {
  /** Number of simple contours (0 for a composite). */
  contours: number;
  /** Number of points in this glyph alone (0 for a composite). */
  points: number;
  /** Length of this glyph's per-glyph instruction stream, in bytes. */
  instructions: number;
  /** Referenced glyph ids, in order (empty for a simple glyph). */
  components: number[];
}

/** One `loca` entry (byte range within `glyf`); start === end means empty. */
export interface GlyphRange {
  start: number;
  end: number;
}

export function readLoca(
  view: DataView,
  loca: TableRef,
  glyf: TableRef,
  numGlyphs: number,
  longFormat: boolean,
): GlyphRange[] {
  const ranges: GlyphRange[] = new Array<GlyphRange>(numGlyphs);
  const entryCount = longFormat
    ? Math.floor(loca.length / 4)
    : Math.floor(loca.length / 2);
  const entry = (i: number): number =>
    longFormat
      ? readU32(view, loca.offset + i * 4)
      : readU16(view, loca.offset + i * 2) * 2;
  let previous = entry(0);
  for (let i = 0; i < numGlyphs; i++) {
    const next = i + 1 < entryCount ? entry(i + 1) : glyf.length;
    ranges[i] = {
      start: glyf.offset + previous,
      end: Math.min(glyf.offset + next, glyf.offset + glyf.length),
    };
    previous = Math.max(previous, next);
  }
  return ranges;
}

/** Parse a glyph program: contours/points for simple, components for composite. */
export function analyzeGlyph(
  view: DataView,
  range: GlyphRange,
): GlyphInfo | null {
  const length = range.end - range.start;
  if (length <= 0)
    return { contours: 0, points: 0, instructions: 0, components: [] };
  if (length < 10) return null;
  const numberOfContours = readI16(view, range.start);
  if (numberOfContours >= 0) {
    if (length < 12 + numberOfContours * 2) return null;
    let points = 0;
    if (numberOfContours > 0) {
      const lastEnd = readU16(
        view,
        range.start + 10 + (numberOfContours - 1) * 2,
      );
      points = lastEnd + 1;
    }
    const instructionLength = readU16(
      view,
      range.start + 10 + numberOfContours * 2,
    );
    return {
      contours: numberOfContours,
      points,
      instructions: instructionLength,
      components: [],
    };
  }
  // Composite: walk the component records.
  const components: number[] = [];
  let at = range.start + 10;
  for (;;) {
    if (at + 4 > range.end) return null;
    const flags = readU16(view, at);
    components.push(readU16(view, at + 2));
    at += 4;
    // The two arguments are words or bytes depending on bit 0 (xy values or
    // anchor points, same size rule).
    at += flags & COMP_ARG_1_AND_2_ARE_WORDS ? 4 : 2;
    if (flags & COMP_WE_HAVE_A_SCALE) at += 2;
    else if (flags & COMP_WE_HAVE_A_TWO_BY_TWO) at += 8;
    else if (flags & COMP_WE_HAVE_AN_X_AND_Y_SCALE) at += 4;
    if (!(flags & COMP_MORE_COMPONENTS)) break;
  }
  return { contours: 0, points: 0, instructions: 0, components };
}
