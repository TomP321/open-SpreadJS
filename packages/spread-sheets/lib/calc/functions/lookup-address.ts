export function columnName(col: number): string {
  let label = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
  return label;
}

interface ParsedArea {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  wholeRow?: boolean;
  wholeCol?: boolean;
}

export function parseAreaText(text: string): ParsedArea | undefined {
  const clean = text.replace(/\$/g, '');
  const rowRange = /^(\d+):(\d+)$/.exec(clean);
  if (rowRange)
    return {
      r1: Number(rowRange[1]) - 1,
      c1: 0,
      r2: Number(rowRange[2]) - 1,
      c2: 0,
      wholeRow: true,
    };
  const colRange = /^([A-Za-z]+):([A-Za-z]+)$/.exec(clean);
  if (colRange) {
    const c1 = columnIndex(colRange[1]!),
      c2 = columnIndex(colRange[2]!);
    if (c1 < 0 || c2 < 0) return undefined;
    return { r1: 0, c1, r2: 0, c2, wholeCol: true };
  }
  const parts = clean.split(':');
  if (parts.length > 2) return undefined;
  const parseCell = (part: string): [number, number] | undefined => {
    const match = /^([A-Za-z]+)(\d+)$/.exec(part);
    if (!match) return undefined;
    const col = columnIndex(match[1]!);
    if (col < 0) return undefined;
    return [Number(match[2]) - 1, col];
  };
  const first = parseCell(parts[0]!);
  if (!first) return undefined;
  const second = parts[1] ? parseCell(parts[1]) : first;
  if (!second) return undefined;
  return {
    r1: Math.min(first[0], second[0]),
    c1: Math.min(first[1], second[1]),
    r2: Math.max(first[0], second[0]),
    c2: Math.max(first[1], second[1]),
  };
}

export function columnIndex(letters: string): number {
  let col = 0;
  for (const ch of letters.toUpperCase())
    col = col * 26 + ch.charCodeAt(0) - 64;
  return col - 1;
}
