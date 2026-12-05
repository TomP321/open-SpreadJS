import type { Condition } from './conditions.ts';
import { conditionState } from './condition-state.ts';
import { type EvalHost } from './conditions.ts';
import { evaluateFormula } from '../calc/api.ts';

export function conditionValidList(
  this: Condition,
  evaluator: unknown,
  baseRow: number,
  baseColumn: number,
): unknown[] {
  const state = conditionState(this);
  // The public evaluator is unknown; retain the original range and engine dispatch.
  const sheet = evaluator as EvalHost | undefined;
  const formula = state.args.formula;
  if (typeof formula === 'string' && formula) {
    const text = formula.startsWith('=') ? formula.slice(1) : formula;
    if (sheet) {
      // TASK 100: the documented sources are absolute ranges (`$A$1:$A$3`); strip `$` for the
      // direct range read so the trial's `createFormulaListValidator("$A$1:$A$3")` lists all cells.
      const rangeMatch = /^([A-Za-z]{1,3})(\d+):([A-Za-z]{1,3})(\d+)$/.exec(
        text.replace(/\$/g, '').trim(),
      );
      if (rangeMatch) {
        const col = (letters: string): number => {
          let value = 0;
          for (const ch of letters.toUpperCase())
            value = value * 26 + ch.charCodeAt(0) - 64;
          return value - 1;
        };
        const c1 = col(rangeMatch[1]!),
          r1 = Number(rangeMatch[2]) - 1;
        const c2 = col(rangeMatch[3]!),
          r2 = Number(rangeMatch[4]) - 1;
        const rows = sheet.getArray(
          Math.min(r1, r2),
          Math.min(c1, c2),
          Math.abs(r2 - r1) + 1,
          Math.abs(c2 - c1) + 1,
        );
        return rows.flat();
      }
      try {
        const result = evaluateFormula(
          sheet,
          formula.startsWith('=') ? formula : `=${formula}`,
          baseRow,
          baseColumn,
        );
        return flattenValues(result);
      } catch {
        return [];
      }
    }
    return [];
  }
  const expected = state.args.expected;
  if (Array.isArray(expected)) return expected;
  if (typeof expected === 'string')
    return expected.split(',').map((value) => value.trim());
  return expected == null ? [] : [expected];
}

/** Flattens an evaluation result (array, reference or scalar) into plain values. */
export function flattenValues(value: unknown): unknown[] {
  if (value === null || value === undefined) return [];
  if (Array.isArray(value)) return value.flatMap(flattenValues);
  if (value instanceof Date) return [value];
  if (typeof value === 'object') {
    // Formula results may expose optional array/error/value fields through their prototype.
    const record = value as {
      toArray?: () => unknown[][];
      error?: string;
      value?: unknown;
    };
    if (typeof record.toArray === 'function')
      return flattenValues(record.toArray());
    if (record.error) return [value];
    if ('value' in record) return flattenValues(record.value);
  }
  return [value];
}
