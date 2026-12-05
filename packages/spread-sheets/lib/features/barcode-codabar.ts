/*
 * Codabar (AIM BC3-1995): 7 elements per character (4 bars, 3 spaces,
 * alternating from a bar). The twelve basic symbols use exactly one wide bar
 * and one wide space; : . / + use three wide bars and no wide space; the
 * delimiters A-D use one wide bar and two adjacent wide spaces. Wide = 3
 * modules, narrow = 1, with one narrow inter-character space.
 */
/*
 * char -> [wide bar positions, wide space positions] (1-based). Transcribed
 * from the AIM BC3 pattern table as reproduced in public symbology references
 * (verified against a third-party decoder).
 */
const CODABAR_PATTERNS: Record<string, [number[], number[]]> = {
  '0': [[4], [3]],
  '1': [[3], [3]],
  '4': [[2], [3]],
  '5': [[1], [3]],
  '2': [[4], [2]],
  '-': [[3], [2]],
  $: [[2], [2]],
  '9': [[1], [2]],
  '6': [[4], [1]],
  '7': [[3], [1]],
  '8': [[2], [1]],
  '3': [[1], [1]],
  '.': [[1, 2, 3], []],
  '/': [[1, 2, 4], []],
  ':': [[1, 3, 4], []],
  '+': [[2, 3, 4], []],
  A: [[2], [2, 3]],
  B: [[4], [1, 2]],
  C: [[4], [2, 3]],
  D: [[3], [2, 3]],
};

function codabarWidths(char: string): number[] | null {
  const entry = CODABAR_PATTERNS[char];
  if (!entry) return null;
  const [bars, spaces] = entry;
  const widths: number[] = [];
  for (let element = 1; element <= 7; element++) {
    if (element % 2 === 1)
      widths.push(bars.includes((element + 1) / 2) ? 3 : 1);
    else widths.push(spaces.includes(element / 2) ? 3 : 1);
  }
  return widths;
}

const codabarWrap = (text: string): string => {
  let data = String(text).toUpperCase();
  if (data && 'ABCD'.indexOf(data[0]) < 0) data = 'A' + data;
  if (data && 'ABCD'.indexOf(data[data.length - 1]) < 0) data += 'A';
  return data;
};

/** Codabar module string; data without delimiters is wrapped in A...A. */
export function encodeCODABAR(text: string): string | null {
  const data = codabarWrap(text);
  const widths: number[] = [];
  for (const char of data) {
    const pattern = codabarWidths(char);
    if (!pattern) return null;
    widths.push(...pattern, 1);
  }
  if (!widths.length) return null;
  widths.pop(); // no inter-character gap after the stop symbol
  let modules = '';
  widths.forEach((width, index) => {
    modules += (index % 2 === 0 ? '1' : '0').repeat(width);
  });
  return modules;
}

/** Codabar label: data with its delimiters. */
export const codabarLabel = (text: string): string => codabarWrap(text);
