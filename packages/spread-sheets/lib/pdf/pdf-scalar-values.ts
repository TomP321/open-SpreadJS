import type { ByteSink } from './pdf-byte-sink.ts';
import { encodeWinAnsi, writeEscaped } from './pdf-string-encoding.ts';

/** A PDF name object, written as `/Name` with `#XX` escapes. */
export class PdfName {
  constructor(readonly value: string) {}
  write(out: ByteSink): void {
    out.pushByte(0x2f); // '/'
    for (let i = 0; i < this.value.length; i++) {
      const code = this.value.charCodeAt(i);
      if (
        code < 0x21 ||
        code > 0x7e ||
        code === 0x23 ||
        code === 0x28 ||
        code === 0x29 ||
        code === 0x3c ||
        code === 0x3e ||
        code === 0x5b ||
        code === 0x5d ||
        code === 0x7b ||
        code === 0x7d ||
        code === 0x2f
      ) {
        out.pushAscii('#' + code.toString(16).toUpperCase().padStart(2, '0'));
      } else {
        out.pushByte(code);
      }
    }
  }
}

/** An indirect reference: `<object> 0 R`. */
export class PdfRef {
  constructor(readonly object: number) {}
  write(out: ByteSink): void {
    out.pushAscii(`${this.object} 0 R`);
  }
}

/** A text string written as a literal `(...)` with WinAnsi bytes. */
export class PdfTextString {
  constructor(
    readonly text: string,
    readonly missing?: number[],
  ) {}
  write(out: ByteSink): void {
    out.pushByte(0x28); // '('
    for (const byte of encodeWinAnsi(this.text, this.missing))
      writeEscaped(byte, out);
    out.pushByte(0x29); // ')'
  }
}

/** A byte string written as a hex string `<...>`. */
export class PdfHexString {
  constructor(readonly bytes: Uint8Array) {}
  /** The `<...>` operand text (for embedding directly into a content stream). */
  hex(): string {
    let body = '';
    for (const byte of this.bytes) body += byte.toString(16).padStart(2, '0');
    return `<${body}>`;
  }
  write(out: ByteSink): void {
    out.pushByte(0x3c);
    for (const byte of this.bytes)
      out.pushAscii(byte.toString(16).padStart(2, '0'));
    out.pushByte(0x3e);
  }
}
