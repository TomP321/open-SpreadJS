/** Two-of-five wide-bar pairs (1-based bar positions), indexed by pair number 1..10. */
const CODE39_PAIRS: [number, number][] = [
  [1, 5],
  [2, 5],
  [1, 2],
  [3, 5],
  [1, 3],
  [2, 3],
  [4, 5],
  [1, 4],
  [2, 4],
  [3, 4],
];
/** Code 39 alphabet in checksum-value order (0..42); '*' is the delimiter. */
const CODE39_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%';
/**
 * Wide-space position (1..4) per decade group: digits s2, A-J s3, K-T s4,
 * U-Z - . space s1 (the star pattern `... | |▮▮|` closes the +30 column).
 */
const CODE39_GROUP_SPACE = [2, 3, 4, 1];
/** $ / + % : five narrow bars, three adjacent wide spaces with the narrow slot at s4, s3, s2, s1. */
const CODE39_SPECIAL: Record<string, number> = { $: 4, '/': 3, '+': 2, '%': 1 };

/** 9 element widths (bars on even indices) for one Code 39 character. */
function code39Widths(char: string): number[] | null {
  if (CODE39_SPECIAL[char] !== undefined) {
    const narrowSpace = CODE39_SPECIAL[char];
    const widths: number[] = [];
    for (let element = 1; element <= 9; element++) {
      if (element % 2 === 1) widths.push(1);
      else widths.push(element / 2 === narrowSpace ? 1 : 3);
    }
    return widths;
  }
  let pair: number;
  let group: number;
  if (char === '*') {
    pair = 10; // bars 3+4
    group = 3; // wide space s1
  } else {
    const index = CODE39_ALPHABET.indexOf(char);
    if (index < 0) return null;
    if (index <= 9) pair = index === 0 ? 10 : index;
    else pair = ((index - 10) % 10) + 1;
    group = index <= 9 ? 0 : Math.min(3, Math.floor((index - 10) / 10) + 1);
  }
  const [wide1, wide2] = CODE39_PAIRS[pair - 1];
  const wideSpace = CODE39_GROUP_SPACE[group];
  const widths: number[] = [];
  let bars = 0;
  let spaces = 0;
  for (let element = 1; element <= 9; element++) {
    if (element % 2 === 1) {
      bars++;
      widths.push(bars === wide1 || bars === wide2 ? 3 : 1);
    } else {
      spaces++;
      widths.push(spaces === wideSpace ? 3 : 1);
    }
  }
  return widths;
}

/**
 * Code 39 module string. `*` delimiters are added automatically and a narrow
 * inter-character space separates every symbol. Narrow = 1 module, wide = 3.
 * `withCheckDigit` appends the mod-43 check character.
 */
export function encodeCODE39(
  text: string,
  withCheckDigit = false,
): string | null {
  const data = String(text).toUpperCase();
  const chars: string[] = [];
  for (const char of data) {
    if (CODE39_ALPHABET.indexOf(char) < 0) return null;
    chars.push(char);
  }
  if (withCheckDigit) chars.push(CODE39_ALPHABET[code39Sum(data) % 43]);
  const symbols = ['*', ...chars, '*'];
  let modules = '';
  symbols.forEach((char, position) => {
    const widths = code39Widths(char);
    if (!widths) return;
    widths.forEach((width, index) => {
      modules += (index % 2 === 0 ? '1' : '0').repeat(width);
    });
    if (position < symbols.length - 1) modules += '0'; // inter-character gap
  });
  return modules;
}

const code39Sum = (data: string): number => {
  let sum = 0;
  for (const char of data) sum += CODE39_ALPHABET.indexOf(char);
  return sum;
};

/** Mod-43 check character of a Code 39 string (null when a character is invalid). */
export function code39CheckDigit(text: string): string | null {
  const data = String(text).toUpperCase();
  for (const char of data) if (CODE39_ALPHABET.indexOf(char) < 0) return null;
  return CODE39_ALPHABET[code39Sum(data) % 43];
}
