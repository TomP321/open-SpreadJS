import type { RowList, BoundPoint } from './bound-types.ts';
import { toNumber, formatCell } from './binding-format.ts';
import type { IValueEncodingOption } from './types.ts';

const aggregateFns: Record<number, (rows: RowList, field: string) => number> = {
  0: (rows, field) => toNumber(rows.length ? rows[0][field] : 0),
  1: (rows, field) => rows.reduce((acc, row) => acc + toNumber(row[field]), 0),
  2: (rows) => rows.length,
  3: (rows, field) =>
    rows.length
      ? rows.reduce((acc, row) => acc + toNumber(row[field]), 0) / rows.length
      : 0,
  4: (rows, field) =>
    rows.reduce((acc, row) => Math.max(acc, toNumber(row[field])), -Infinity),
  5: (rows, field) =>
    rows.reduce((acc, row) => Math.min(acc, toNumber(row[field])), Infinity),
  12: (rows, field) =>
    new Set(rows.map((row) => String(row[field] ?? ''))).size,
  13: (rows, field) =>
    rows.length ? toNumber(rows[rows.length - 1][field]) : 0,
};

export function aggregateName(aggregate: number | undefined): number {
  return aggregate === undefined ? 1 : aggregate; // default: sum
}

export function aggregate(agg: number, rows: RowList, field: string): number {
  const fn = aggregateFns[agg] ?? aggregateFns[1];
  const result = fn(rows, field);
  return Number.isFinite(result) ? result : 0;
}

export function aggregatePoint(
  spec: IValueEncodingOption | undefined,
  rows: RowList,
): BoundPoint {
  if (!spec) return { value: 0, count: rows.length };
  return {
    value: aggregate(aggregateName(spec.aggregate), rows, spec.field),
    count: rows.length,
    sampleRow: rows[0],
  };
}

export function firstValueOf(rows: RowList, field: string): string {
  return rows.length ? formatCell(rows[0][field]) : '';
}
