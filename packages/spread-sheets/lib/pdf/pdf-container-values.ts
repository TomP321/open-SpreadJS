import type { ByteSink } from './pdf-byte-sink.ts';
import type {
  PdfName,
  PdfRef,
  PdfTextString,
  PdfHexString,
} from './pdf-scalar-values.ts';
import { pdfNumberText } from './pdf-number.ts';

/** A PDF array. */
export class PdfArray {
  constructor(readonly items: PdfValue[] = []) {}
  write(out: ByteSink): void {
    out.pushByte(0x5b); // '['
    for (const item of this.items) {
      writeValue(item, out);
      out.pushByte(0x20);
    }
    out.pushByte(0x5d); // ']'
  }
}

/** A PDF dictionary, written in insertion order. */
export class PdfDict {
  private readonly entries = new Map<string, PdfValue>();
  set(key: string, value: PdfValue | undefined): this {
    if (value === undefined) this.entries.delete(key);
    else this.entries.set(key, value);
    return this;
  }
  get(key: string): PdfValue | undefined {
    return this.entries.get(key);
  }
  get size(): number {
    return this.entries.size;
  }
  write(out: ByteSink): void {
    out.pushAscii('<< ');
    for (const [key, value] of this.entries) {
      out.pushByte(0x2f);
      out.pushAscii(key);
      out.pushByte(0x20);
      writeValue(value, out);
      out.pushByte(0x20);
    }
    out.pushAscii(this.entries.size ? '>>' : ' >>');
  }
}

export type PdfValue =
  | number
  | boolean
  | null
  | readonly PdfValue[]
  | PdfName
  | PdfRef
  | PdfArray
  | PdfDict
  | PdfTextString
  | PdfHexString;

/** Write any value (plain JS numbers/booleans/null/arrays included). */
export function writeValue(value: PdfValue, out: ByteSink): void {
  if (value === null) {
    out.pushAscii('null');
    return;
  }
  if (typeof value === 'number') {
    writeNumber(value, out);
    return;
  }
  if (typeof value === 'boolean') {
    out.pushAscii(value ? 'true' : 'false');
    return;
  }
  if (Array.isArray(value)) {
    new PdfArray([...value]).write(out);
    return;
  }
  // Array.isArray does not narrow readonly arrays; all remaining PDF objects expose write().
  (value as Pick<PdfName, 'write'>).write(out);
}

function writeNumber(value: number, out: ByteSink): void {
  out.pushAscii(pdfNumberText(value));
}
