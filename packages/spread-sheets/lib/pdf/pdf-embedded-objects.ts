/*
 * Embedded TrueType fonts in the PDF writer (Task 17).
 *
 * One record per font program used by a document. While pages are painted the
 * record collects the glyph ids the text runs actually reference; when the
 * document is flushed it writes the object chain the PDF specification
 * requires for a Unicode-capable embedded font (ISO 32000-1 §9.7.4.2,
 * Identity-H):
 *
 *   Type0 font ── Encoding /Identity-H, DescendantFonts → CIDFontType2,
 *                 ToUnicode → CMap stream
 *   CIDFontType2 ── CIDToGIDMap /Identity (CID = glyph id), /W widths of the
 *                 used glyphs, FontDescriptor →
 *   FontDescriptor ── Flags/FontBBox/Ascent/Descent/ItalicAngle/CapHeight/
 *                 StemV from the parsed tables, FontFile2 →
 *   FontFile2 stream ── the font program subset to the glyphs actually used
 *                 (Task 22; whole when subsetting is impossible or would not
 *                 save bytes; deflated), /Length1 its raw size.
 *   ToUnicode stream ── `beginbfchar` map from every used glyph back to its
 *                 code point, so extracted/searched text equals the cells.
 *
 * Subsetting keeps glyph ids stable (unused ids below the highest used one get
 * empty glyphs), so the `Tj` hex strings, `/W` entries and ToUnicode codes the
 * pages already reference stay valid. The embedded program's name carries the
 * standard 6-letter subset tag (`ABCDEF+PostScriptName`).
 */
import { PdfDict, PdfName, PdfRef, PdfTextString, PdfWriter, pdfNumber } from './pdf-writer.ts';
import { type TrueTypeFont } from './truetype.ts';
import { type EmbeddedStreamSink } from './pdf-embedded.ts';

export interface PendingObjects {
  type0: number;
  cidFont: number;
  descriptor: number;
  toUnicode: number;
  fontFile: number;
}

export function writeFontObjects(font: TrueTypeFont, program: { bytes: Uint8Array; name: string }, writer: PdfWriter, sink: EmbeddedStreamSink, pending: PendingObjects, widthsArray: () => (number | number[])[], toUnicodeCMap: () => Uint8Array): void {
    const toEm = (value: number): number => pdfNumber((value * 1000) / font.unitsPerEm);

    const fontFile = new PdfDict();
    fontFile.set('Length1', program.bytes.length);
    sink.addPending(pending.fontFile, fontFile, program.bytes);

    let flags = 32; // NonSymbolic: a CID font drawn with Identity-H.
    if (font.fixedPitch) flags |= 1;
    if (font.serif) flags |= 2;
    if (font.italic) flags |= 64;
    const descriptor = new PdfDict()
      .set('Type', new PdfName('FontDescriptor'))
      .set('FontName', new PdfName(program.name))
      .set('Flags', flags)
      .set('FontBBox', font.bbox.map(toEm))
      .set('ItalicAngle', pdfNumber(font.italicAngle))
      .set('Ascent', toEm(font.ascender))
      .set('Descent', toEm(font.descender))
      .set('CapHeight', toEm(font.capHeight || Math.round(font.ascender * 0.7)))
      .set('StemV', Math.max(40, Math.round(40 + font.weight / 12)))
      .set('FontFile2', new PdfRef(pending.fontFile));
    writer.setObject(pending.descriptor, descriptor);

    const cidFont = new PdfDict()
      .set('Type', new PdfName('Font'))
      .set('Subtype', new PdfName('CIDFontType2'))
      .set('BaseFont', new PdfName(program.name))
      .set('CIDSystemInfo', new PdfDict()
        .set('Registry', new PdfTextString('Adobe'))
        .set('Ordering', new PdfTextString('Identity'))
        .set('Supplement', 0))
      .set('FontDescriptor', new PdfRef(pending.descriptor))
      .set('DW', 1000)
      .set('W', widthsArray())
      .set('CIDToGIDMap', new PdfName('Identity'));
    writer.setObject(pending.cidFont, cidFont);

    const toUnicodeDict = new PdfDict();
    sink.addPending(pending.toUnicode, toUnicodeDict, toUnicodeCMap());

    const type0 = new PdfDict()
      .set('Type', new PdfName('Font'))
      .set('Subtype', new PdfName('Type0'))
      .set('BaseFont', new PdfName(program.name))
      .set('Encoding', new PdfName('Identity-H'))
      .set('DescendantFonts', [new PdfRef(pending.cidFont)])
      .set('ToUnicode', new PdfRef(pending.toUnicode));
    writer.setObject(pending.type0, type0);
}
