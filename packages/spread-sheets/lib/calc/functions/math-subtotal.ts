import { EvalContext, Args } from '../evaluate.ts';
import type { OmitCell } from './math-aggregate-args.ts';
import { Value, error, ErrorCode } from '../values.ts';
import { NestedArgs } from './math-aggregate-args.ts';
import {
  averageValues,
  countValues,
  aggregateValues,
} from './math-aggregate-numbers.ts';
import { varianceValues } from './math-aggregate-statistics.ts';

/**
 * Cells SUBTOTAL leaves out: every referenced cell whose own formula calls
 * SUBTOTAL or AGGREGATE. Like the trial, a nested subtotal is never counted
 * twice by the summary above it (hidden rows, in contrast, are still counted).
 */
function nestedSubtotalCell(ctx: EvalContext): OmitCell {
  return (sheet, row, col) => {
    const text = ctx.host.getFormulaText(sheet, row, col);
    return (
      !!text && /(?:^|[^A-Za-z0-9_.])@?(?:SUBTOTAL|AGGREGATE)\s*\(/i.test(text)
    );
  };
}

export function subtotal(args: Args, ctx: EvalContext): Value {
  const code = Math.trunc(args.number(0));
  const mode = code >= 100 ? code - 100 : code;
  const valuesArgs = new Array(args.count - 1);
  for (let index = 1; index < args.count; index++)
    valuesArgs[index - 1] = args.value(index);
  const nested = new NestedArgs(valuesArgs, nestedSubtotalCell(ctx));
  switch (mode) {
    case 1:
      return averageValues(nested, ctx);
    case 2:
      return countValues(nested, ctx, false);
    case 3:
      return countValues(nested, ctx, true);
    case 4:
      return aggregateValues(nested, ctx, 'max');
    case 5:
      return aggregateValues(nested, ctx, 'min');
    case 6:
      return aggregateValues(nested, ctx, 'product');
    case 7:
      return varianceValues(nested, ctx, true, true);
    case 8:
      return varianceValues(nested, ctx, true, false);
    case 9:
      return aggregateValues(nested, ctx, 'sum');
    case 10:
      return varianceValues(nested, ctx, false, true);
    case 11:
      return varianceValues(nested, ctx, false, false);
    default:
      return error(ErrorCode.value);
  }
}
