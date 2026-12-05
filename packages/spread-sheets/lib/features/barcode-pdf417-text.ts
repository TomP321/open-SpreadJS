export const MODE_ALPHA = 0;
const MODE_LOWER = 1;
const MODE_MIXED = 2;
const MODE_PUNCT = 3; // entered only by the Mixed latch (25); Alpha/Lower/Mixed reach punctuation by shift (29)
/** Mixed submode characters, codeword value -> character (25 unused; 26 = space). */
const MIXED_CHARS = Array.from('0123456789&\r\t,:#-.$/+%*=^');
const MIXED_SPACE = 26;
/** Punctuation submode, codeword value -> character (value 29 = back to Alpha). */
/** Order is 15438 Table A.5 (semicolon first, question mark between `)` and `{`). */
const PUNCT_CHARS = Array.from(';<>@[\\]_`~!\r\t,:\n-.$/"|*()?{}\'');

const mixedValue = (char: string): number => {
  if (char === ' ') return MIXED_SPACE;
  const index = MIXED_CHARS.indexOf(char);
  return index < 0 ? -1 : index;
};
const punctValue = (char: string): number => {
  const index = PUNCT_CHARS.indexOf(char);
  return index < 0 ? -1 : index;
};

const isAlphaChar = (char: string): boolean =>
  char === ' ' || (char >= 'A' && char <= 'Z');
const isLowerChar = (char: string): boolean =>
  char === ' ' || (char >= 'a' && char <= 'z');
const isMixedChar = (char: string): boolean => mixedValue(char) >= 0;
const isPunctChar = (char: string): boolean => punctValue(char) >= 0;
export const isTextChar = (char: string): boolean =>
  isAlphaChar(char) ||
  isLowerChar(char) ||
  isMixedChar(char) ||
  isPunctChar(char);

/** One run of text-compaction characters appended as codeword pairs (ISO Table 6). */
export function textRunCodewords(
  text: string,
  startSubmode: number,
): { codewords: number[]; submode: number } {
  const values: number[] = [];
  let submode = startSubmode;
  let charIndex = 0;
  while (charIndex < text.length) {
    const char = text[charIndex];
    switch (submode) {
      case MODE_ALPHA:
        switch (true) {
          case isAlphaChar(char):
            values.push(char === ' ' ? 26 : char.charCodeAt(0) - 65);
            break;
          case isLowerChar(char):
            submode = MODE_LOWER;
            values.push(27);
            continue;
          case isMixedChar(char):
            submode = MODE_MIXED;
            values.push(28);
            continue;
          default:
            values.push(29, punctValue(char)); // SHIFT to punctuation (29): one character only
        }
        break;
      case MODE_LOWER:
        switch (true) {
          case isLowerChar(char):
            values.push(char === ' ' ? 26 : char.charCodeAt(0) - 97);
            break;
          case isAlphaChar(char):
            values.push(27, char.charCodeAt(0) - 65);
            break;
          case isMixedChar(char):
            submode = MODE_MIXED;
            values.push(28);
            continue;
          default:
            values.push(29, punctValue(char));
        }
        break;
      case MODE_MIXED:
        switch (true) {
          case isMixedChar(char):
            values.push(mixedValue(char));
            break;
          case isAlphaChar(char):
            submode = MODE_ALPHA;
            values.push(28);
            continue;
          case isLowerChar(char):
            submode = MODE_LOWER;
            values.push(27);
            continue;
          default:
            values.push(29, punctValue(char));
        }
        break;
      case MODE_PUNCT:
        // Punctuation submode (entered only via the Mixed latch 25): 29 = back to Alpha.
        if (isPunctChar(char)) values.push(punctValue(char));
        else {
          submode = MODE_ALPHA;
          values.push(29);
          continue; // re-handle this character in Alpha
        }
        break;
      default:
        values.push(29, punctValue(char)); // defensive: all text characters matched the branches above
    }
    charIndex++;
  }
  const codewords: number[] = [];
  for (let i = 0; i < values.length; i += 2)
    codewords.push(
      values[i] * 30 + (i + 1 < values.length ? values[i + 1] : 29),
    );
  return { codewords, submode };
}
