import { define, type DefinedFunction } from './common.ts';
import { matrixOf } from './lookup-compare.ts';
import {
  ScalarValue,
  CalcArray,
  ReferenceValue,
  CalcError,
  error,
  ErrorCode,
} from '../values.ts';

export const LOOKUP_ARRAY_FUNCTIONS: DefinedFunction[] = [
  define('TRANSPOSE', 1, 1, (args, ctx) => {
    const source = matrixOf(args, ctx, 0);
    const rows: ScalarValue[][] = [];
    for (let col = 0; col < source.colCount; col++) {
      const row: ScalarValue[] = [];
      for (let line = 0; line < source.rowCount; line++)
        row.push(source.at(line, col));
      rows.push(row);
    }
    return new CalcArray(rows);
  }),
  define('AREAS', 1, 255, (args, ctx) => {
    /* TASK 124 (measured on the trial): AREAS counts only the reference arguments
     * (`=AREAS(1)` -> 0, `=AREAS(A1:A3,1,2)` -> 1) and a single-cell reference pointing at an
     * error propagates it (`=AREAS(D1)` -> #DIV/0!). */
    let areas = 0;
    for (let index = 0; index < args.count; index++) {
      const value = args.value(index);
      if (!(value instanceof ReferenceValue)) continue;
      if (value.areas.length === 1) {
        const area = value.areas[0]!;
        if (area.r1 === area.r2 && area.c1 === area.c2) {
          const cell = ctx.host.getCellValue(area.sheet, area.r1, area.c1);
          if (cell instanceof CalcError) return cell;
        }
      }
      areas += value.areas.length;
    }
    return areas;
  }),
  define('FORMULATEXT', 1, 1, (args, ctx) => {
    /* TASK 124 (measured): FORMULATEXT requires a reference (`=FORMULATEXT(1)` -> #VALUE!). */
    const value = args.value(0);
    if (!(value instanceof ReferenceValue) || !value.areas.length)
      return error(ErrorCode.value);
    const area = value.areas[0]!;
    const formula = ctx.host.getFormulaText(area.sheet, area.r1, area.c1);
    // TASK 124 (measured): FORMULATEXT of a formula-less cell answers #N/A.
    return formula ? `=${formula}` : error(ErrorCode.na);
  }),
];
