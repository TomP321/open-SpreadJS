import { Range, Style } from '../primitives.ts';
import { type JsonRecord, styleFromJSON } from '../serialization.ts';

export function rangesToJSON(ranges: Range[]): JsonRecord[] {
  return ranges.map((range) => ({
    row: range.row,
    col: range.col,
    rowCount: range.rowCount,
    colCount: range.colCount,
  }));
}

export function rangesFromJSON(value: unknown): Range[] {
  return (Array.isArray(value) ? value : []).map((raw) => {
    const json = raw as JsonRecord;
    return new Range(Number(json.row), Number(json.col), Number(json.rowCount), Number(json.colCount));
  });
}

export function styleOrUndefined(value: unknown): Style | undefined {
  if (!value) return undefined;
  if (value instanceof Style) return value;
  if (typeof value === 'string') return Object.assign(new Style(), { parentName: value });
  return styleFromJSON(value) as Style;
}
