/**
 * Convert one big-endian base-256 digit array to base-900 words with
 * schoolbook division (a 6-byte group exceeds float64 precision, so no
 * Number() round-trip is allowed here).
 */
function base256To900(digits: number[], wordCount: number): number[] {
  let cur = [...digits];
  const words: number[] = [];
  for (;;) {
    let remainder = 0;
    const quotient: number[] = [];
    for (const digit of cur) {
      const value = remainder * 256 + digit;
      const q = Math.floor(value / 900);
      if (q || quotient.length) quotient.push(q);
      remainder = value % 900;
    }
    words.unshift(remainder);
    if (!quotient.length) break;
    cur = quotient;
  }
  while (words.length < wordCount) words.unshift(0);
  return words;
}

/** Byte compaction for one run: 6 bytes -> 5 base-900 codewords, leftover bytes one per codeword (ISO 15438 5.4.7). */
export function byteRunCodewords(bytes: number[]): number[] {
  const out: number[] = [];
  let i = 0;
  for (; i + 6 <= bytes.length; i += 6)
    out.push(...base256To900(bytes.slice(i, i + 6), 5));
  for (; i < bytes.length; i++) out.push(bytes[i]);
  return out;
}

export const toIsoBytes = (text: string): number[] | null => {
  const out: number[] = [];
  for (const char of text) {
    const code = char.codePointAt(0)!;
    if (code > 255) return null;
    out.push(code);
  }
  return out;
};

export const toUtf8Bytes = (text: string): number[] => {
  const out: number[] = [];
  for (const char of text) {
    const code = char.codePointAt(0)!;
    switch (true) {
      case code < 0x80:
        out.push(code);
        break;
      case code < 0x800:
        out.push(0xc0 | (code >> 6), 0x80 | (code & 63));
        break;
      case code < 0x10000:
        out.push(
          0xe0 | (code >> 12),
          0x80 | ((code >> 6) & 63),
          0x80 | (code & 63),
        );
        break;
      default:
        out.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 63),
          0x80 | ((code >> 6) & 63),
          0x80 | (code & 63),
        );
    }
  }
  return out;
};
