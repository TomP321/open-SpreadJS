import { EvalContext, MISSING, raise } from '../evaluate.ts';
import {
  Value,
  ReferenceValue,
  CalcArray,
  parseNumberText,
  ErrorCode,
} from '../values.ts';

/**
 * Cells an aggregate must leave out, asked per referenced cell.
 * Used by SUBTOTAL to skip nested subtotals, like the trial does.
 */
export type OmitCell = (
  sheet: Parameters<EvalContext['host']['getFormulaText']>[0],
  row: number,
  col: number,
) => boolean;

/** Minimal Args-compatible wrapper used by SUBTOTAL/AGGREGATE. */
export class NestedArgs {
  constructor(
    readonly values: Value[],
    readonly omit?: OmitCell,
  ) {}
  get count(): number {
    return this.values.length;
  }
  isMissing(index: number): boolean {
    return this.values[index] === undefined || this.values[index] === MISSING;
  }
  value(index: number): Value {
    return this.values[index] ?? MISSING;
  }
  scalar(index: number): Value {
    const value = this.values[index];
    if (value === undefined || value === MISSING) return null;
    if (value instanceof ReferenceValue) return value.areas[0] ? null : null;
    if (value instanceof CalcArray) return value.at(0, 0);
    // The legacy fallback passes other Value variants through unchanged.
    return value;
  }
  number(index: number): number {
    const value = this.scalar(index);
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (value === null) return 0;
    if (typeof value === 'string') {
      const parsed = parseNumberText(value);
      if (parsed !== undefined) return parsed;
    }
    raise(ErrorCode.value);
  }
}

export class IgnoreErrorArgs extends NestedArgs {
  constructor(
    values: Value[],
    private readonly ignoreErrors: boolean,
  ) {
    super(values);
  }
  override value(index: number): Value {
    return super.value(index);
  }
}

export function iterateWrapped(
  args: NestedArgs,
  ctx: EvalContext,
): Iterable<Value> {
  function* iterate(values: Value[]): Iterable<Value> {
    for (const value of values) {
      if (value instanceof ReferenceValue) {
        for (const area of value.areas)
          for (let row = area.r1; row <= area.r2; row++)
            for (let col = area.c1; col <= area.c2; col++) {
              // SUBTOTAL/AGGREGATE never count a nested subtotal cell.
              if (args.omit && args.omit(area.sheet, row, col)) continue;
              yield ctx.host.getCellValue(area.sheet, row, col);
            }
      } else if (value instanceof CalcArray) {
        for (const row of value.array) for (const item of row) yield item;
      } else if (value !== MISSING) yield value;
    }
  }
  return iterate(args.values);
}
