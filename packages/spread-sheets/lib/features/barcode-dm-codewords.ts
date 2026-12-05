const ASCII_FNC1 = 233;
const ASCII_UPPER_SHIFT = 235;
const BASE256_LATCH = 231;
const isDigit = (char: string): boolean => char >= '0' && char <= '9';

/** ASCII encodation codewords; null when a code point above 255 needs Base 256. */
export function asciiCodewords(text: string): number[] | null {
  const cw: number[] = [];
  let i = 0;
  while (i < text.length) {
    if (isDigit(text[i]) && i + 1 < text.length && isDigit(text[i + 1])) {
      cw.push(130 + Number(text[i]) * 10 + Number(text[i + 1]));
      i += 2;
      continue;
    }
    const code = text.charCodeAt(i);
    if (code === 0) return null;
    if (code === 127) {
      cw.push(ASCII_FNC1, 0); // FNC1 + (DEL + 1 - 128)
      i++;
      continue;
    }
    if (code > 255) return null; // needs the Base 256 (UTF-8) route
    if (code > 127) {
      // Standard ASCII "Upper Shift": 235 then (charCode - 127); readers
      // return the Latin-1 character directly.
      cw.push(ASCII_UPPER_SHIFT, code - 127);
      i++;
      continue;
    }
    cw.push(code + 1);
    i++;
  }
  return cw;
}

/**
 * Base 256 codewords: latch (not randomized) at the 1-based stream position
 * `startPos`, then the length field and every data byte (UTF-8) randomized
 * with the 255-state Annex P algorithm. Length is one codeword below 250 and
 * two codewords (floor(d / 250) + 249, d % 250) for 250..1555.
 */
export function base256Codewords(text: string, startPos = 1): number[] | null {
  const bytes: number[] = [];
  for (const char of text) {
    const code = char.codePointAt(0)!;
    switch (true) {
      case code < 0x80:
        bytes.push(code);
        break;
      case code < 0x800:
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 63));
        break;
      case code < 0x10000:
        bytes.push(
          0xe0 | (code >> 12),
          0x80 | ((code >> 6) & 63),
          0x80 | (code & 63),
        );
        break;
      default:
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 63),
          0x80 | ((code >> 6) & 63),
          0x80 | (code & 63),
        );
    }
  }
  const n = bytes.length;
  if (n === 0 || n > 1555) return null;
  const cw: number[] = [BASE256_LATCH];
  let position = startPos; // 1-based position of the latch in the data stream
  const randomized = (value: number): number =>
    (value + randomize255State(++position)) % 256;
  if (n < 250) {
    cw.push(randomized(n));
  } else {
    cw.push(randomized(Math.floor(n / 250) + 249), randomized(n % 250));
  }
  for (const byte of bytes) cw.push(randomized(byte));
  return cw;
}

/** Annex P randomization state for Base 256 codeword position `position` (1-based). */
export const randomize255State = (position: number): number =>
  ((149 * position) % 255) + 1;

/** Annex P randomization state for pad position `position` (1-based). */
export const randomize253State = (position: number): number =>
  ((149 * position) % 253) + 1;

/**
 * Pad the codeword stream to `capacity`: the first pad is 129; each further
 * pad at 1-based stream position P is 129 + randomize253State(P), reduced by
 * 254 when it exceeds 254 (ISO/IEC 16022 Annex P).
 */
export function padCodewords(cw: number[], capacity: number): number[] {
  const result = [...cw];
  while (result.length < capacity) {
    if (result.length === cw.length) {
      result.push(129);
      continue;
    }
    let pad = 129 + randomize253State(result.length + 1);
    if (pad > 254) pad -= 254;
    result.push(pad);
  }
  return result;
}
