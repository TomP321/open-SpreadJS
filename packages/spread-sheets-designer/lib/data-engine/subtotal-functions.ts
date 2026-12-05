/** SUBTOTAL function numbers; the trial's "Count" is COUNTA (3). */
export const SUBTOTAL_CODE: Record<string, number> = {
  Sum: 9,
  Count: 3,
  Average: 1,
  Max: 4,
  Min: 5,
  Product: 6,
};

/** Function word used in the "East <word>" label; the trial writes "Total" for Sum. */
export function subtotalWord(fn: string): string {
  return !fn || fn === 'Sum' ? 'Total' : fn;
}

/* ----------------------------------------------------------- subtotal -- */

export type GroupRun = { start: number; end: number; key: unknown };

export function valuesLooseEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || a === undefined)
    return b === null || b === undefined || b === '';
  if (b === null || b === undefined)
    return a === null || a === undefined || a === '';
  return String(a) === String(b);
}
