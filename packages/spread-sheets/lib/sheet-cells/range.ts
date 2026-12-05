import type { Worksheet } from '../worksheet.ts';
import { CellRange } from '../range.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function a1Cell(
  sheet: Worksheet,
  row: unknown,
  col: unknown,
  value: unknown,
): [number, number, unknown] {
  if (typeof row === 'string') {
    const addressMatch = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/.exec(row.trim());
    if (addressMatch) {
      let columnNumber = 0;
      for (const ch of addressMatch[1].toUpperCase())
        columnNumber = columnNumber * 26 + (ch.charCodeAt(0) - 64);
      return [Number(addressMatch[2]) - 1, columnNumber - 1, col];
    }
  }
  // Preserve the numeric overload fallback, including malformed runtime arguments for downstream validation.
  return [row as number, col as number, value];
}

export function getCell(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): CellRange {
  return new CellRange(sheet, row, col, 1, 1, area);
}

export function getRange(
  sheet: Worksheet,
  row: number | string,
  col = 0,
  rowCount = 1,
  colCount = 1,
  area = VIEW,
): CellRange {
  if (typeof row === 'string') {
    const address = row.replace(/^.*!/, '').replace(/\$/g, '');
    const [start, end = start] = address.split(':');
    const parse = (part: string): [number, number] => {
      const match = part.match(/^([A-Za-z]*)(\d*)$/);
      if (!match || !part) throw new Error('Invalid range address');
      let c = 0;
      for (const ch of match[1].toUpperCase())
        c = c * 26 + ch.charCodeAt(0) - 64;
      return [match[2] ? Number(match[2]) - 1 : -1, match[1] ? c - 1 : -1];
    };
    const [r, c] = parse(start),
      [er, ec] = parse(end);
    return new CellRange(
      sheet,
      r,
      c,
      r < 0 ? -1 : er - r + 1,
      c < 0 ? -1 : ec - c + 1,
      col || VIEW,
    );
  }
  return new CellRange(sheet, row, col, rowCount, colCount, area);
}
