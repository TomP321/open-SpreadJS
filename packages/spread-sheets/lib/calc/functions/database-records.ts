import {
  ScalarValue,
  CalcError,
  error,
  ErrorCode,
  dateToSerial,
  parseNumberText,
  isError,
} from '../values.ts';
import { EvalContext, raiseError } from '../evaluate.ts';
import { makeCriterion, matchesCriterion } from './common.ts';

export function fieldIndex(
  database: ScalarValue[][],
  field: ScalarValue,
): number | CalcError {
  if (typeof field === 'number') {
    const index = Math.trunc(field);
    if (index < 1 || index > (database[0]?.length ?? 0))
      return error(ErrorCode.value);
    return index - 1;
  }
  const name = String(field ?? '').toLowerCase();
  const headers = database[0] ?? [];
  for (let index = 0; index < headers.length; index++)
    if (String(headers[index] ?? '').toLowerCase() === name) return index;
  return error(ErrorCode.value);
}

export function matchingRows(
  database: ScalarValue[][],
  criteria: ScalarValue[][],
  ctx: EvalContext,
): ScalarValue[][] {
  const headers = database[0] ?? [];
  const criteriaHeaders = criteria[0] ?? [];
  const columns: {
    index: number;
    criterion: ReturnType<typeof makeCriterion>;
  }[][] = [];
  for (let row = 1; row < criteria.length; row++) {
    const conditions: {
      index: number;
      criterion: ReturnType<typeof makeCriterion>;
    }[] = [];
    for (let col = 0; col < criteriaHeaders.length; col++) {
      const value = criteria[row]?.[col] ?? null;
      if (value === null || value === '') continue;
      const header = String(criteriaHeaders[col] ?? '').toLowerCase();
      const index = headers.findIndex(
        (item) => String(item ?? '').toLowerCase() === header,
      );
      if (index < 0) return [];
      conditions.push({ index, criterion: makeCriterion(value) });
    }
    columns.push(conditions);
  }
  const result: ScalarValue[][] = [];
  for (let row = 1; row < database.length; row++) {
    const data = database[row]!;
    let matched = false;
    for (const conditions of columns) {
      let all = true;
      for (const { index, criterion } of conditions)
        if (!matchesCriterion(criterion, data[index] ?? null, ctx)) {
          all = false;
          break;
        }
      if (all) {
        matched = true;
        break;
      }
    }
    if (matched) result.push(data);
  }
  return result;
}

export function numberValue(value: ScalarValue): number | undefined {
  if (value === null) return undefined;
  if (typeof value === 'number') return value;
  if (value instanceof Date) return dateToSerial(value);
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string') return parseNumberText(value);
  if (isError(value)) raiseError(value);
  return undefined;
}
