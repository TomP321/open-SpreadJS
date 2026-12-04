import { CalcError, dateToSerial } from '../calc/values.ts';

/**
 * Sort rank of a cell value (19.2.5 trial probe, supervisor 2026-12-01): ascending order is
 * numbers (dates by their serial), then errors, then text, then booleans (false before true).
 * Blank cells (null, undefined, '') are not ranked here: they always go last, in both directions.
 */
function sortRank(value: unknown): number {
  if (typeof value === 'number' || value instanceof Date) return 0;
  if (value instanceof CalcError) return 1;
  if (typeof value === 'boolean') return 3;
  return 2;
}

/** True for the cells the trial keeps at the bottom of every sort. */
export function isBlankSortValue(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

export function compareValues(a: unknown, b: unknown): number {
  const rankA = sortRank(a);
  const rankB = sortRank(b);
  if (rankA !== rankB) return rankA - rankB;
  if (rankA === 0) {
    // Rank zero guarantees numeric values or dates; sortRank is not a type predicate.
    const numberA = a instanceof Date ? dateToSerial(a) : (a as number);
    const numberB = b instanceof Date ? dateToSerial(b) : (b as number);
    if (numberA === numberB) return 0;
    return numberA < numberB ? -1 : 1;
  }
  if (rankA === 3) return Number(a) - Number(b);
  // Text and errors: case-insensitive, by UTF-16 code unit like the trial ("Zulu" < "Éclair",
  // "10" < "9"); equal keys keep their original order (stable sort).
  const textA = String(a).toLowerCase();
  const textB = String(b).toLowerCase();
  if (textA === textB) return 0;
  return textA < textB ? -1 : 1;
}
