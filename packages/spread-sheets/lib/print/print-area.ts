import type { Worksheet } from '../worksheet.ts';
import { PRINT_AREA_NAME } from './print-options.ts';

export function readPrintArea(
  sheet: Worksheet | undefined,
): { row1: number; col1: number; row2: number; col2: number } | null {
  if (!sheet) return null;
  const name = sheet.getCustomName(PRINT_AREA_NAME);
  if (!name) return null;
  const expression = name._formulaText() || String(name.getExpression() ?? '');
  const match = /\$?([A-Za-z]{1,3})\$?(\d+):\$?([A-Za-z]{1,3})\$?(\d+)/.exec(
    expression,
  );
  if (!match) return null;
  const colIndex = (letters: string): number => {
    let index = 0;
    for (const char of letters.toUpperCase())
      index = index * 26 + char.charCodeAt(0) - 64;
    return index - 1;
  };
  return {
    col1: colIndex(match[1]),
    row1: Number(match[2]) - 1,
    col2: colIndex(match[3]),
    row2: Number(match[4]) - 1,
  };
}
