/** Column index to its A1 letter (`0` -> `A`). */
export function columnLabel(col: number): string {
  let label = '';
  for (let n = col; ; n = Math.floor(n / 26) - 1) {
    label = String.fromCharCode(65 + (n % 26)) + label;
    if (n < 26) break;
  }
  return label;
}

/** Sheet name as a formula reference quotes it (only names with special characters get quoted). */
export function sheetQuote(name: string): string {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ? name : `'${name}'`;
}
