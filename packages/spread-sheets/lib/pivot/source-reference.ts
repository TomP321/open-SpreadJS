/** Parse `Sheet1!A1:D10` (sheet part optional). */
export function parseRangeRef(ref: string): {
  sheet: string | null;
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
} | null {
  const m =
    /^(?:([^!]+)!)?\$?([A-Za-z]{1,3})\$?(\d+)(?::\$?([A-Za-z]{1,3})\$?(\d+))?$/.exec(
      ref.trim(),
    );
  if (!m) return null;
  const col = lettersToIndex(m[2]!);
  const row = Number(m[3]) - 1;
  const col2 = m[4] ? lettersToIndex(m[4]) : col;
  const row2 = m[5] ? Number(m[5]) - 1 : row;
  return {
    sheet: m[1] ?? null,
    row: Math.min(row, row2),
    col: Math.min(col, col2),
    rowCount: Math.abs(row2 - row) + 1,
    colCount: Math.abs(col2 - col) + 1,
  };
}

export function indexToLetters(index: number): string {
  let out = '';
  let n = index;
  for (;;) {
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26) - 1;
    if (n < 0) break;
  }
  return out;
}

function lettersToIndex(letters: string): number {
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}
export { lettersToIndex };
