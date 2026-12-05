import { Args, EvalContext } from '../evaluate.ts';
import {
  Value,
  ReferenceValue,
  CalcArray,
  error,
  ErrorCode,
  ScalarValue,
  isError,
  normalizeNumber,
} from '../values.ts';
import { matchingRows, fieldIndex, numberValue } from './database-records.ts';

type Mode =
  | 'sum'
  | 'average'
  | 'count'
  | 'counta'
  | 'max'
  | 'min'
  | 'product'
  | 'stdev'
  | 'stdevp'
  | 'var'
  | 'varp'
  | 'get';

export function aggregate(args: Args, ctx: EvalContext, mode: Mode): Value {
  // TASK 124 (measured): the trial's D* family requires reference database and criteria
  // operands (DSUM(A1:A3,1,2) and DSUM(D1,1,2) both answer #VALUE!).
  if (
    !(args.value(0) instanceof ReferenceValue) &&
    !(args.value(0) instanceof CalcArray)
  )
    return error(ErrorCode.value);
  if (
    !(args.value(2) instanceof ReferenceValue) &&
    !(args.value(2) instanceof CalcArray)
  )
    return error(ErrorCode.value);
  const database = args.array(0);
  const field = args.scalar(1);
  const criteria = args.array(2);
  const table: ScalarValue[][] = [];
  for (let row = 0; row < database.rowCount; row++) {
    const line: ScalarValue[] = [];
    for (let col = 0; col < database.colCount; col++)
      line.push(database.at(row, col));
    table.push(line);
  }
  const criteriaTable: ScalarValue[][] = [];
  for (let row = 0; row < criteria.rowCount; row++) {
    const line: ScalarValue[] = [];
    for (let col = 0; col < criteria.colCount; col++)
      line.push(criteria.at(row, col));
    criteriaTable.push(line);
  }
  const rows = matchingRows(table, criteriaTable, ctx);
  if (mode === 'count') {
    const index = fieldIndex(table, field);
    if (isError(index)) return index;
    let count = 0;
    for (const row of rows)
      if (typeof row[index] === 'number' || row[index] instanceof Date) count++;
    return count;
  }
  if (mode === 'counta') {
    const index = fieldIndex(table, field);
    if (isError(index)) return index;
    return rows.filter(
      (row) =>
        row[index] !== null && row[index] !== undefined && row[index] !== '',
    ).length;
  }
  if (mode === 'get') {
    if (!rows.length) return error(ErrorCode.value);
    if (rows.length > 1) return error(ErrorCode.num);
    const index = fieldIndex(table, field);
    if (isError(index)) return index;
    const value = rows[0]![index] ?? null;
    return value;
  }
  const index = fieldIndex(table, field);
  if (isError(index)) return index;
  const values: number[] = [];
  for (const row of rows) {
    const value = numberValue(row[index] ?? null);
    if (value !== undefined) values.push(value);
  }
  switch (mode) {
    case 'sum':
      return normalizeNumber(values.reduce((sum, value) => sum + value, 0));
    case 'average':
      if (!values.length) return error(ErrorCode.div0);
      return normalizeNumber(
        values.reduce((sum, value) => sum + value, 0) / values.length,
      );
    case 'max':
      return values.length ? Math.max(...values) : 0;
    case 'min':
      return values.length ? Math.min(...values) : 0;
    case 'product':
      return values.length
        ? normalizeNumber(values.reduce((product, value) => product * value, 1))
        : 0;
    case 'stdev':
    case 'stdevp':
    case 'var':
    case 'varp': {
      if (!values.length) return error(ErrorCode.div0);
      if (values.length < 2 && (mode === 'stdev' || mode === 'var'))
        return error(ErrorCode.div0);
      const average =
        values.reduce((sum, value) => sum + value, 0) / values.length;
      let ss = 0;
      for (const value of values) ss += (value - average) ** 2;
      const divisor =
        mode === 'stdevp' || mode === 'varp'
          ? values.length
          : values.length - 1;
      const variance = ss / divisor;
      return normalizeNumber(
        mode === 'stdev' || mode === 'stdevp' ? Math.sqrt(variance) : variance,
      );
    }
  }
}
