import { define, type DefinedFunction } from './common.ts';
import {
  CalcArray,
  error,
  ErrorCode,
  ScalarValue,
  isError,
  parseNumberText,
  normalizeNumber,
} from '../values.ts';
import { applyProduct, pairAggregate } from './math-products.ts';
import { raiseError } from '../evaluate.ts';
import { criteriaSum } from './math-criteria.ts';
import { multiCriteria } from './math-multi-criteria.ts';

export const MATH_PRODUCT_FUNCTIONS: DefinedFunction[] = [
  define('SUMPRODUCT', 1, 255, (args, _ctx) => {
    let result: CalcArray | undefined;
    for (let index = 0; index < args.count; index++) {
      const array = args.array(index);
      if (!result) {
        result = array;
        continue;
      }
      const rows = result.rowCount;
      const cols = result.colCount;
      if (array.rowCount !== rows || array.colCount !== cols)
        return error(ErrorCode.value);
      const product: ScalarValue[][] = [];
      for (let r = 0; r < rows; r++) {
        const row: ScalarValue[] = [];
        for (let c = 0; c < cols; c++)
          row.push(applyProduct(result.at(r, c), array.at(r, c)));
        product.push(row);
      }
      result = new CalcArray(product);
    }
    let total = 0;
    for (let r = 0; r < (result?.rowCount ?? 0); r++)
      for (let c = 0; c < (result?.colCount ?? 0); c++) {
        const value = result!.at(r, c);
        if (isError(value)) raiseError(value);
        if (typeof value === 'number') total += value;
        else if (typeof value === 'boolean') total += value ? 1 : 0;
        else if (typeof value === 'string') {
          const parsed = parseNumberText(value);
          if (parsed !== undefined) total += parsed;
        }
      }
    return normalizeNumber(total);
  }),
  define('SUMIF', 2, 3, (args, ctx) => criteriaSum(args, ctx, 'sum')),
  define('SUMIFS', 3, 255, (args, ctx) => multiCriteria(args, ctx, 'sum')),
  define('SUMX2MY2', 2, 2, (args, ctx) =>
    pairAggregate(args, ctx, (a, b) => a * a - b * b),
  ),
  define('SUMX2PY2', 2, 2, (args, ctx) =>
    pairAggregate(args, ctx, (a, b) => a * a + b * b),
  ),
  define('SUMXMY2', 2, 2, (args, ctx) =>
    pairAggregate(args, ctx, (a, b) => (a - b) * (a - b)),
  ),
];
