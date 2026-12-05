import {
  PdfDict,
  PdfHexString,
  PdfName,
  PdfRef,
  PdfWriter,
} from './pdf-writer.ts';
import { type TrueTypeFont } from './truetype.ts';
import {
  widthsArray,
  toUnicodeCMap,
  encodeGlyphs,
} from './pdf-embedded-glyphs.ts';
import {
  type PendingObjects,
  writeFontObjects,
} from './pdf-embedded-objects.ts';
import { embeddableProgram } from './pdf-embedded-program.ts';

/** A pending-stream hook of `PdfResourcePool` (minimized to what this needs). */
export interface EmbeddedStreamSink {
  /** Reserve an object whose (uncompressed) body is deflated at flush time. */
  addPending(object: number, dict: PdfDict, data: Uint8Array): void;
}

/**
 * The pool-side record of one embedded font: glyph lookup/encoding while
 * painting, object construction in `finalize()`.
 */
export class EmbeddedTrueTypeFont {
  /** The `/Fn`-style resource alias the content streams use. */
  readonly alias: PdfName;
  /** The parsed font program. */
  readonly font: TrueTypeFont;
  /** Glyph ids used, mapped to the first code point that referenced them. */
  private readonly used = new Map<number, number>();
  private readonly pending: PendingObjects;
  private finalized = false;
  /** The glyph id of `?`, resolved lazily (the documented last resort). */
  private questionGlyph: number | undefined;

  constructor(
    font: TrueTypeFont,
    alias: string,
    private readonly writer: PdfWriter,
    private readonly sink: EmbeddedStreamSink,
  ) {
    this.font = font;
    this.alias = new PdfName(alias);
    this.pending = {
      type0: writer.reserve(),
      cidFont: writer.reserve(),
      descriptor: writer.reserve(),
      toUnicode: writer.reserve(),
      fontFile: writer.reserve(),
    };
  }

  /** The `/Font` resource entry of this font (the Type0 object). */
  get type0Ref(): PdfRef {
    return new PdfRef(this.pending.type0);
  }

  /** Glyph id for a code point, counting it missing and using `?`/`.notdef` when absent. */
  glyph(codePoint: number, missing?: number[]): number {
    const glyph = this.font.glyphId(codePoint);
    if (glyph) {
      this.used.set(glyph, codePoint);
      return glyph;
    }
    missing?.push(codePoint);
    if (this.questionGlyph === undefined)
      this.questionGlyph = this.font.glyphId(0x3f);
    if (this.questionGlyph) {
      this.used.set(this.questionGlyph, 0x3f);
      return this.questionGlyph;
    }
    this.used.set(0, 0);
    return 0;
  }

  /** Advance width of a glyph in 1/1000 em (what `/W` and layout use). */
  advanceInEm(glyph: number): number {
    return this.font.advanceWidthInEm(glyph);
  }

  /** Encode `text` as the glyph-id hex operand of a `Tj` in Identity-H. */
  encode(text: string, missing?: number[]): PdfHexString {
    return encodeGlyphs(
      text,
      (code, omitted) => this.glyph(code, omitted),
      missing,
    );
  }

  /** The `/W` array: `[ c [ w1 w2 ... ] ... ]` over the used glyph ids. */
  private widthsArray(): (number | number[])[] {
    return widthsArray(this.used, (glyph) => this.advanceInEm(glyph));
  }

  /** Build the ToUnicode CMap for the glyphs actually used. */
  private toUnicodeCMap(): Uint8Array {
    return toUnicodeCMap(this.used);
  }

  /**
   * The program to embed: a subset over the glyphs used by this document
   * (Task 22), or the whole font when subsetting is impossible or would not
   * actually save bytes. The subset name carries the `ABCDEF+` tag.
   */
  private embeddableProgram(): { bytes: Uint8Array; name: string } {
    return embeddableProgram(this.font, this.used);
  }

  /** Write every object of the chain. Called once, from the pool's flush. */
  finalize(): void {
    if (this.finalized) return;
    this.finalized = true;
    const { font } = this;
    const program = this.embeddableProgram();
    writeFontObjects(
      font,
      program,
      this.writer,
      this.sink,
      this.pending,
      () => this.widthsArray(),
      () => this.toUnicodeCMap(),
    );
  }
}
