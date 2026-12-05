/*
 * Minimal PDF 1.7 document writer (Task 16: `Workbook.savePDF`).
 *
 * Everything here is written from the public PDF specification (ISO 32000-1):
 * an indirect-object table, a cross-reference table and a trailer. Values are
 * modelled with the small wrapper classes below so a plain JS `string` stays a
 * text string and a `PdfName` stays a name.
 *
 * Streams are compressed with zlib (`/Filter /FlateDecode`) through the
 * standard `CompressionStream('deflate')` API when the host provides it
 * (browsers, Node >= 18); otherwise the raw bytes are written uncompressed.
 */
import { ByteSink } from './pdf-byte-sink.ts';
import { PdfRef, PdfHexString } from './pdf-scalar-values.ts';
import {
  PdfArray,
  PdfDict,
  writeValue,
  type PdfValue,
} from './pdf-container-values.ts';

export { ByteSink } from './pdf-byte-sink.ts';
export {
  PdfName,
  PdfRef,
  PdfTextString,
  PdfHexString,
} from './pdf-scalar-values.ts';
export {
  PdfArray,
  PdfDict,
  writeValue,
  type PdfValue,
} from './pdf-container-values.ts';
export { pdfNumber, pdfNumberText } from './pdf-number.ts';
export { encodeWinAnsi } from './pdf-string-encoding.ts';
export { deflate } from './pdf-compression.ts';
export { pdfDate, pdfDocumentId } from './pdf-document-metadata.ts';

interface PdfObjectBody {
  /** Serialized `n 0 obj ... endobj` bytes without the header. */
  value?: PdfValue;
  dict?: PdfDict;
  stream?: Uint8Array;
}

/**
 * Collects indirect objects (dictionaries, optionally with a stream) and
 * serializes them with a byte-accurate cross-reference table.
 */
export class PdfWriter {
  private readonly objects: (PdfObjectBody | undefined)[] = [];
  /** Reserve an object number before its body is known (async image encoding). */
  reserve(): number {
    this.objects.push(undefined);
    return this.objects.length;
  }
  /** Add a plain object (dictionary, array, ...) and return its number. */
  addObject(value: PdfValue): number {
    const number = this.reserve();
    this.objects[number - 1] = { value };
    return number;
  }
  setObject(number: number, value: PdfValue): void {
    this.objects[number - 1] = { value };
  }
  setStream(number: number, dict: PdfDict, data: Uint8Array): void {
    this.objects[number - 1] = { dict, stream: data };
  }
  /** Serialize the document. Every reserved object must have been filled in. */
  build(
    root: PdfDict,
    info: PdfDict | null,
    documentId: Uint8Array,
  ): Uint8Array {
    const rootRef = new PdfRef(this.addObject(root));
    const infoRef = info ? new PdfRef(this.addObject(info)) : null;
    const out = new ByteSink();
    out.pushAscii('%PDF-1.7\n%\xe2\xe3\xcf\xd3\n');
    const offsets: number[] = [];
    for (let i = 0; i < this.objects.length; i++) {
      const body = this.objects[i];
      if (!body) throw new Error(`PDF object ${i + 1} was never filled in`);
      offsets.push(out.length);
      out.pushAscii(`${i + 1} 0 obj\n`);
      if (body.stream) {
        body.dict!.set('Length', body.stream.length);
        body.dict!.write(out);
        out.pushAscii('\nstream\n');
        out.pushBytes(body.stream);
        out.pushAscii('\nendstream\n');
      } else {
        writeValue(body.value ?? null, out);
        out.pushByte(0x0a);
      }
      out.pushAscii('endobj\n');
    }
    const startxref = out.length;
    out.pushAscii(`xref\n0 ${this.objects.length + 1}\n`);
    out.pushAscii('0000000000 65535 f \n');
    for (const offset of offsets)
      out.pushAscii(`${String(offset).padStart(10, '0')} 00000 n \n`);
    const trailer = new PdfDict();
    trailer.set('Size', this.objects.length + 1);
    trailer.set('Root', rootRef);
    if (infoRef) trailer.set('Info', infoRef);
    trailer.set(
      'ID',
      new PdfArray([
        new PdfHexString(documentId),
        new PdfHexString(documentId),
      ]),
    );
    out.pushAscii('trailer\n');
    trailer.write(out);
    out.pushAscii(`\nstartxref\n${startxref}\n%%EOF\n`);
    return out.bytes();
  }
}
