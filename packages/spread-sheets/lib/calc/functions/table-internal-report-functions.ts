import { Args } from '../evaluate.ts';
import { Value, ErrorCode, error, isError } from '../values.ts';
import { isReference, argValue } from './table-internal-scalar.ts';
import { type DefinedFunction, define } from './common.ts';

// ---- report/table field helpers (no report context outside a pivot table) ------

/**
 * The R.* helpers take calc-field references. Measured answers outside a report:
 * references answer #NAME? or #VALUE!, plain numbers/texts answer #REF!, #VALUE! or
 * #NAME? depending on the function; every row matches the battery table.
 */
function reportField(
  nameResult: 'ref' | 'value' | 'name',
  textResult: 'ref' | 'value' | 'name',
  referenceResult: 'ref' | 'value' | 'name',
): (args: Args) => Value {
  const table = {
    ref: ErrorCode.ref,
    value: ErrorCode.value,
    name: ErrorCode.name,
  };
  return (args) => {
    // TASK 124 (measured): references are never scalarized here (R.A(D1,1) -> #NAME? even
    // though D1 is an error cell).
    const first = args.value(0);
    if (isReference(first)) return error(table[referenceResult]);
    if (isError(first)) return first;
    if (typeof first === 'string') return error(table[textResult]);
    return error(table[nameResult]);
  };
}

/** Functions that always answer #VALUE! outside their table/frame context. */
export function alwaysValue(
  name: string,
  min: number,
  max: number,
  propagateFirstError = true,
): DefinedFunction {
  return define(name, min, max, (args) => {
    if (propagateFirstError) {
      const first = argValue(args, 0);
      if (isError(first)) return first;
    }
    return error(ErrorCode.value);
  });
}

/** Zero-argument internal helpers that answer 0 (measured; used by sparkline/percentile UI). */
export function zeroHelper(name: string): DefinedFunction {
  return define(name, 0, 0, () => 0);
}

export const TABLE_INTERNAL_REPORT_FUNCTIONS: DefinedFunction[] = [
  // R.* report field helpers — measured answers per family (see reportField above).
  define('R.A', 2, 2, reportField('ref', 'value', 'name')),
  define('R.CUMULATIVE', 1, 3, reportField('ref', 'ref', 'name')),
  define('R.INDEX', 1, 2, reportField('ref', 'ref', 'ref')),
  define('R.MOM', 1, 3, reportField('ref', 'ref', 'name')),
  define('R.PROPORTION', 1, 3, reportField('ref', 'ref', 'name')),
  define('R.R', 2, 2, reportField('ref', 'value', 'name')),
  define('R.RANK', 1, 4, reportField('ref', 'ref', 'ref')),
  define('R.V', 1, 255, reportField('ref', 'ref', 'name')),
  define('R.YOY', 2, 3, reportField('ref', 'ref', 'name')),
  // TASK 124 (measured): outside a report these three answer #NAME? for any scalar argument.
  define('R.CURRENTPAGE', 0, 1, reportField('name', 'name', 'name')),
  define('R.PAGECOUNT', 0, 1, reportField('name', 'name', 'name')),
  define('R.PAGESCOUNT', 0, 1, reportField('name', 'name', 'name')),
];
