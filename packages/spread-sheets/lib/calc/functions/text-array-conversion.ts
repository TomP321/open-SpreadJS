import { ScalarValue, ReferenceValue, error, ErrorCode, CalcArray, isError, CalcError } from '../values.ts';
import { scalarText } from './text-arguments.ts';
import { define, type DefinedFunction } from './common.ts';

function arrayCellText(value: ScalarValue): string {
  // TASK 124 (measured): braces format quotes text, prints booleans TRUE/FALSE and leaves blanks empty.
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return `"${value}"`;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return scalarText(value);
}

function arrayCellFlatText(value: ScalarValue): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return scalarText(value);
}

export const TEXT_ARRAY_CONVERSION_FUNCTIONS: DefinedFunction[] = [
  define('VALUETOTEXT', 1, 2, (args, ctx) => {
    // TASK 124 (measured): a multi-cell reference answers #VALUE! (VALUETOTEXT(A1:A3,1));
    // a single-cell reference resolves (error cells propagate); the optional display
    // argument must be a boolean (VALUETOTEXT(1,2) -> #VALUE!).
    const value = args.value(0);
    let resolved: ScalarValue = value as ScalarValue;
    if (value instanceof ReferenceValue) {
      if (value.areas.length !== 1) return error(ErrorCode.value);
      const area = value.areas[0]!;
      if (area.r2 > area.r1 || area.c2 > area.c1) return error(ErrorCode.value);
      resolved = ctx.host.getCellValue(area.sheet, area.r1, area.c1) as ScalarValue;
    } else if (value instanceof CalcArray) {
      if (value.rowCount > 1 || value.colCount > 1) return error(ErrorCode.value);
      resolved = value.at(0, 0) as ScalarValue;
    }
    if (isError(resolved)) return resolved;
    if (!args.isMissing(1)) {
      const display = args.value(1);
      if (typeof display !== 'boolean') return error(ErrorCode.value);
    }
    void ctx;
    return scalarText(resolved);
  }),
  define('ARRAYTOTEXT', 1, 2, (args, ctx) => {
    // TASK 124 (measured): the [format] argument must be 0/1 (a boolean counts); anything
    // else answers #VALUE! (ARRAYTOTEXT(1,2)). Format 1 wraps the matrix in braces with
    // ';' between rows, ',' between columns and quotes around text (ARRAYTOTEXT(B1:C3,1)
    // -> {4,"abc";"5",;TRUE,0}). A single-cell reference propagates its error value.
    let format = 0;
    if (!args.isMissing(1)) {
      const value = args.value(1);
      if (typeof value === 'boolean') format = value ? 1 : 0;
      else if (typeof value === 'number') {
        format = Math.trunc(value);
        if (format !== 0 && format !== 1) return error(ErrorCode.value);
      } else return error(ErrorCode.value);
    }
    const raw = args.value(0);
    if (raw instanceof ReferenceValue && raw.areas.length === 1) {
      const area = raw.areas[0]!;
      if (area.r1 === area.r2 && area.c1 === area.c2) {
        const cell = ctx.host.getCellValue(area.sheet, area.r1, area.c1) as ScalarValue;
        if (isError(cell)) return cell;
        return format === 1 ? `{${arrayCellText(cell)}}` : arrayCellFlatText(cell);
      }
    }
    const matrix = args.matrix(0);
    const rows: string[] = [];
    const flat: string[] = [];
    for (let row = 0; row < matrix.rowCount; row++) {
      const line: string[] = [];
      for (let col = 0; col < matrix.colCount; col++) {
        const value = matrix.at(row, col);
        const text = isError(value) ? (value as CalcError).error : arrayCellText(value);
        line.push(text);
        flat.push(text);
      }
      rows.push(line.join(','));
    }
    return format === 1 ? `{${rows.join(';')}}` : flat.join(', ');
  }),
];
