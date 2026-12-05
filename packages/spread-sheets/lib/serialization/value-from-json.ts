import {
  CalcError,
  BarcodeExValue,
  ImageExValue,
  SparklineExValue,
  isErrorString,
} from '../calc/values.ts';
import { serialToDate } from '../formatter.ts';
import { object, type JsonRecord } from './json-record.ts';

export function deserializeValue(value: unknown): unknown {
  if (typeof value === 'number' || typeof value === 'boolean' || value === null)
    return value;
  if (typeof value === 'string') {
    // TASK 119: fast path — only the '/OADate(…)' marker needs the regex; a character scan keeps
    // plain text (the overwhelming majority of stored values) off the matcher entirely.
    if (value.charCodeAt(0) !== 47 || value.charCodeAt(1) !== 79) return value; // not "/O…"
    if (!value.startsWith('/OADate(')) return value;
    const date = /^\/OADate\((-?[\d.]+)\)\/$/.exec(value);
    return date ? serialToDate(Number(date[1])) : value;
  }
  if (Array.isArray(value)) return value.map(deserializeValue);
  if (value && typeof value === 'object') {
    // The object branch recognizes dynamic serialized value tags by name.
    const record = value as JsonRecord;
    if (
      record.typeName === 'SparklineExValue' &&
      typeof record.name === 'string'
    ) {
      const payload = object(deserializeValue(record.value));
      // TASK 46: the trial stores barcode results as `SparklineExValue` records flagged
      // `isBarcode`; a stored `BarcodeExValue` type name is still accepted (older files).
      if (payload.isBarcode === true)
        return new BarcodeExValue(record.name, payload);
      return new SparklineExValue(record.name, payload);
    }
    if (record.typeName === 'BarcodeExValue' && typeof record.name === 'string')
      return new BarcodeExValue(
        record.name,
        object(deserializeValue(record.value)),
      );
    if (record.typeName === 'ImageExValue')
      return new ImageExValue(object(deserializeValue(record.value)));
    if (
      typeof record._calcError === 'string' &&
      isErrorString(record._calcError)
    )
      return new CalcError(record._calcError);
    if (typeof record.error === 'string' && isErrorString(record.error))
      return new CalcError(record.error);
    // TASK 144 (battery keys average/deleteSheetRows): the trial's workbook toJSON stores a
    // cached formula error as `{_code,_error,zYr:true}` — accept that spelling on load.
    if (typeof record._error === 'string' && isErrorString(record._error))
      return new CalcError(record._error);
  }
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, deserializeValue(v)]),
    );
  return value;
}
