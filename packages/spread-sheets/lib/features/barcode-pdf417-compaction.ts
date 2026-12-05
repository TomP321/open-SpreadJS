import {
  MODE_ALPHA,
  textRunCodewords,
  isTextChar,
} from './barcode-pdf417-text.ts';
import { numericCodewords } from './barcode-pdf417-numeric.ts';
import {
  byteRunCodewords,
  toIsoBytes,
  toUtf8Bytes,
} from './barcode-pdf417-byte.ts';
export const LATCH_TEXT = 900;
const LATCH_BYTE_PADDED = 901;
const LATCH_NUMERIC = 902;
const LATCH_BYTE = 924;
/** High-level codewords (without the leading length symbol) per ISO 15438 4.4.2. */
export function pdf417HighLevel(text: string): number[] {
  if (!text) return [];
  if (/^[0-9]+$/.test(text)) {
    if (text.length >= 13)
      return [LATCH_NUMERIC, ...numericCodewords(text), LATCH_TEXT];
    return textRunCodewords(text, MODE_ALPHA).codewords;
  }
  if ([...text].every(isTextChar))
    return textRunCodewords(text, MODE_ALPHA).codewords;
  const iso = toIsoBytes(text);
  const bytes = iso ?? toUtf8Bytes(text);
  if (bytes.length % 6 === 0)
    return [LATCH_BYTE, ...byteRunCodewords(bytes), LATCH_TEXT];
  return [LATCH_BYTE_PADDED, ...byteRunCodewords(bytes)];
}
