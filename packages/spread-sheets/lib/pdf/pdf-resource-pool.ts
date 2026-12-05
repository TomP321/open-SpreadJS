import {
  PdfDict,
  PdfName,
  PdfRef,
  deflate,
  type PdfWriter,
} from './pdf-writer.ts';
import { EmbeddedTrueTypeFont } from './pdf-embedded.ts';
import type { TrueTypeFont } from './truetype.ts';
import type { NamedRef, PendingStream } from './pdf-resource-types.ts';
import { shadingDictionary } from './pdf-shading-dict.ts';
import { reserveImageStreams } from './pdf-image-streams.ts';
import { resourceDictionary } from './pdf-resource-dict.ts';
import {
  baseFontDictionary,
  opacityDictionary,
} from './pdf-resource-simple-dicts.ts';

/** Interned `/Resources` of a document: fonts, extended states, shadings, images. */
export class PdfResourcePool {
  private readonly fonts = new Map<string, NamedRef>();
  private readonly embedded = new Map<TrueTypeFont, EmbeddedTrueTypeFont>();
  private readonly states = new Map<string, NamedRef>();
  private readonly shadings = new Map<string, NamedRef>();
  private readonly images = new Map<string, NamedRef>();
  private readonly imageOfSource = new WeakMap<object, NamedRef>();
  private fontCount = 0;
  private stateCount = 0;
  private shadingCount = 0;
  private imageCount = 0;
  /** Streams whose body is produced after painting (zlib compression is async). */
  readonly pending: PendingStream[] = [];

  constructor(readonly writer: PdfWriter) {}

  font(baseName: string): PdfName {
    let entry = this.fonts.get(baseName);
    if (!entry) {
      const object = this.writer.addObject(baseFontDictionary(baseName));
      entry = { name: `F${++this.fontCount}`, ref: new PdfRef(object) };
      this.fonts.set(baseName, entry);
    }
    return new PdfName(entry.name);
  }

  /**
   * Intern an embedded TrueType font (Task 17). The same parsed program shares
   * one Type0 object chain for the whole document; the record accumulates the
   * glyph ids used while pages paint and writes `/W`/ToUnicode at `flush()`.
   */
  embeddedFont(font: TrueTypeFont): EmbeddedTrueTypeFont {
    let entry = this.embedded.get(font);
    if (!entry) {
      entry = new EmbeddedTrueTypeFont(
        font,
        `F${++this.fontCount}`,
        this.writer,
        this,
      );
      this.embedded.set(font, entry);
    }
    return entry;
  }

  /** Reserve a stream object whose raw bytes are deflated at `flush()`. */
  addPending(object: number, dict: PdfDict, data: Uint8Array): void {
    this.pending.push({ object, dict, data });
  }

  /** Opacity state, or null when fully opaque (the PDF default). */
  extState(alpha: number): PdfName | null {
    if (!(alpha < 0.9995)) return null;
    const rounded = Math.max(0, Math.round(alpha * 1000) / 1000);
    let entry = this.states.get(String(rounded));
    if (!entry) {
      const object = this.writer.addObject(opacityDictionary(rounded));
      entry = { name: `GS${++this.stateCount}`, ref: new PdfRef(object) };
      this.states.set(String(rounded), entry);
    }
    return new PdfName(entry.name);
  }

  axialShading(
    coords: number[],
    stops: { offset: number; rgb: number[] }[],
  ): PdfName | null {
    const sorted = [...stops].sort((a, b) => a.offset - b.offset);
    if (!sorted.length) return null;
    const key = JSON.stringify({ coords, sorted });
    let entry = this.shadings.get(key);
    if (!entry) {
      const object = this.writer.addObject(shadingDictionary(coords, sorted));
      entry = { name: `Sh${++this.shadingCount}`, ref: new PdfRef(object) };
      this.shadings.set(key, entry);
    }
    return new PdfName(entry.name);
  }

  /** Reuse the XObject of a full-source image that is already embedded. */
  imageForSource(source: object): NamedRef | undefined {
    return this.imageOfSource.get(source);
  }

  /** Reserve an image XObject; its (compressed) body is written by `flush()`. */
  addImage(
    source: object | null,
    rgb: Uint8Array,
    alpha: Uint8Array | null,
    width: number,
    height: number,
  ): PdfName {
    const name = `Im${++this.imageCount}`;
    const object = reserveImageStreams(
      this.writer,
      this.pending,
      rgb,
      alpha,
      width,
      height,
    );
    const entry: NamedRef = { name, ref: new PdfRef(object) };
    this.images.set(name, entry);
    if (source) this.imageOfSource.set(source, entry);
    return new PdfName(name);
  }

  /** Compress every pending stream body. Called after all pages are painted. */
  async flush(): Promise<void> {
    for (const entry of this.embedded.values()) entry.finalize();
    for (const stream of this.pending) {
      const { data, compressed } = await deflate(stream.data);
      if (compressed) stream.dict.set('Filter', new PdfName('FlateDecode'));
      this.writer.setStream(stream.object, stream.dict, data);
    }
    this.pending.length = 0;
  }

  resources(): PdfDict {
    return resourceDictionary(
      this.fonts,
      this.embedded,
      this.images,
      this.states,
      this.shadings,
    );
  }
}
