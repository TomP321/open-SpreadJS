import { astToText, parseFormula, translateRefs } from '../calc/parser.ts';

/* Translating relative refs into a canonical pattern must stay in positive
 * coordinate space for any sheet position, so shift by a large constant. */
const SHIFT = 4_000_000;

export function canonicalPattern(
  text: string,
  row: number,
  col: number,
): string | null {
  try {
    return astToText(
      translateRefs(parseFormula(text), SHIFT - row, SHIFT - col),
    );
  } catch {
    return null;
  }
}

/** Expand one shared-formula group member for cell `(row, col)`. */
export function expandSharedFormula(
  text: string,
  baseRow: number,
  baseColumn: number,
  row: number,
  col: number,
): string | null {
  try {
    return astToText(
      translateRefs(parseFormula(text), row - baseRow, col - baseColumn),
    );
  } catch {
    return null;
  }
}
