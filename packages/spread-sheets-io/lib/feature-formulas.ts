import { normalFormula, type RecordValue } from './common.ts';
export const comparison = [
  'equal',
  'notEqual',
  'greaterThan',
  'greaterThanOrEqual',
  'lessThan',
  'lessThanOrEqual',
  'between',
  'notBetween',
];
export function formulaValue(value: unknown): string {
  if (typeof value === 'string') {
    const d = /^\/OADate\(([-\d.]+)\)\/$/.exec(value);
    if (d) return d[1];
    if (value.startsWith('=')) return value.slice(1);
    if (/^[+-]?\d+(?:\.\d+)?$/.test(value)) return value;
    return '"' + value.replace(/"/g, '""') + '"';
  }
  return String(value ?? '');
}
export function readFormulaValue(value: string): unknown {
  if (/^"[\s\S]*"$/.test(value)) return value.slice(1, -1).replace(/""/g, '"');
  if (value.trim() !== '' && Number.isFinite(+value)) return +value;
  return '=' + normalFormula(value);
}
export function conditionValue(c: RecordValue): unknown {
  return c.formula !== undefined ? '=' + c.formula : c.expected;
}
export function escapeFormula(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
