import { CalcError } from '../calc/values.ts';
import { dateToSerial } from '../formatter.ts';
import { LineBorder } from '../primitives.ts';
import { trialErrorJSON } from './error-json.ts';

export function serializeValue(value: unknown): unknown {
  // TASK 119: primitives are the overwhelming majority of cell values — return them without
  // touching Array.isArray/Object checks (the big-workbook export profile showed 17% here).
  const t = typeof value;
  if (
    t === 'string' ||
    t === 'number' ||
    t === 'boolean' ||
    value === null ||
    value === undefined
  )
    return value;
  if (value instanceof Date) return `/OADate(${dateToSerial(value)})/`;
  // TASK 75 / TASK 144 (battery keys average/deleteSheetRows): inside `workbook.toJSON()` the
  // trial stores a cached calculation error as `{_code,_error,zYr:true}` (the `{_calcError,
  // _code}` identity belongs to `toJSON()` on the live object — `JSON.stringify(getValue())`),
  // not with our internal `{error}` property.
  if (value instanceof CalcError) return trialErrorJSON(value);
  // TASK 157: a `LineBorder` serializes through its own toJSON (the trial drops the default
  // `'black'` colour there, so `{style:1}` round-trips; see LineBorder in primitives.ts).
  if (value instanceof LineBorder) return value.toJSON();
  if (Array.isArray(value))
    return Array.from(value, (item) =>
      serializeValue(item === undefined ? null : item),
    );
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, serializeValue(v)]),
    );
  return value;
}
