export function columnName(index: number): string {
  let name = '';
  let n = index + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    name = String.fromCharCode(65 + rem) + name;
    n = Math.floor((n - rem) / 26);
  }
  return name;
}

/** Parse `=A1`, `A1` or `=A1:B3` (the range top-left is used). */
export function parseDestinationAddress(
  text: string,
): { row: number; col: number } | null {
  const match = /\$?([A-Za-z]{1,3})\$?(\d{1,7})/.exec(
    String(text ?? '').trim(),
  );
  if (!match) return null;
  return {
    row: Math.max(0, Number(match[2]) - 1),
    col: parseColumnName(match[1]!.toUpperCase()),
  };
}

export function parseColumnName(letters: string): number {
  let n = 0;
  for (const char of letters.toUpperCase())
    n = n * 26 + (char.charCodeAt(0) - 64);
  return n - 1;
}
