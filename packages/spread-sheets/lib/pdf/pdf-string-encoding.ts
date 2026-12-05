import { winAnsiByteFor } from './pdf-fonts.ts';
import type { ByteSink } from './pdf-byte-sink.ts';

export function writeEscaped(byte: number, out: ByteSink): void {
  if (byte === 0x28 || byte === 0x29 || byte === 0x5c) {
    out.pushByte(0x5c);
    out.pushByte(byte);
    return;
  }
  if (byte === 0x0a) {
    out.pushAscii('\\n');
    return;
  }
  if (byte === 0x0d) {
    out.pushAscii('\\r');
    return;
  }
  if (byte === 0x09) {
    out.pushAscii('\\t');
    return;
  }
  if (byte === 0x08) {
    out.pushAscii('\\b');
    return;
  }
  if (byte === 0x0c) {
    out.pushAscii('\\f');
    return;
  }
  if (byte < 0x20 || byte > 0x7e) {
    out.pushAscii('\\' + byte.toString(8).padStart(3, '0'));
    return;
  }
  out.pushByte(byte);
}

/**
 * Map text to WinAnsi (code page 1252) bytes. Characters without a WinAnsi
 * code are replaced by `?` and their code points recorded in `missing`
 * (embedded TrueType fonts are task 17).
 */
export function encodeWinAnsi(text: string, missing?: number[]): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.codePointAt(i)!;
    if (code > 0xffff) i++;
    const byte = winAnsiByteFor(code);
    if (byte === null) {
      bytes.push(0x3f /* '?' */);
      missing?.push(code);
    } else bytes.push(byte);
  }
  return bytes;
}
