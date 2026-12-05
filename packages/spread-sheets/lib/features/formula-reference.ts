/** Convert A, B, ... AA to a zero-based column index, or -1 when out of range. */
function columnIndex(letters: string): number {
  if (letters.length > 3) return -1;
  let index = 0;
  for (const char of letters.toUpperCase())
    index = index * 26 + char.charCodeAt(0) - 64;
  return index - 1;
}

/** Split an A1-style address (optionally sheet-qualified and absolute) into grid coordinates. */
export function parseReference(text: string):
  | {
      sheetName?: string;
      row1: number;
      col1: number;
      row2: number;
      col2: number;
    }
  | undefined {
  let rest = text,
    sheetName: string | undefined;
  const bang = rest.lastIndexOf('!');
  if (bang >= 0) {
    sheetName = rest.slice(0, bang);
    rest = rest.slice(bang + 1);
    if (sheetName.startsWith("'") && sheetName.endsWith("'"))
      sheetName = sheetName.slice(1, -1).replaceAll("''", "'");
    else if (!/^[A-Za-z_][A-Za-z0-9_.]*$/.test(sheetName)) return undefined;
  }
  const match =
    /^\$?([A-Za-z]{1,3})\$?(\d+)(?::\$?([A-Za-z]{1,3})\$?(\d+))?$/.exec(rest);
  if (!match) return undefined;
  const col1 = columnIndex(match[1]),
    col2 = match[3] ? columnIndex(match[3]) : col1;
  const row1 = Number(match[2]) - 1,
    row2 = match[4] ? Number(match[4]) - 1 : row1;
  if (col1 < 0 || col2 < 0 || row1 < 0 || row2 < 0) return undefined;
  return { sheetName, row1, col1, row2, col2 };
}
