import { type Worksheet } from '../worksheet.ts';

export function cellKey(sheet: Worksheet, row: number, col: number): string {
  return `${sheet.name().toLowerCase()}:${row}:${col}`;
}
