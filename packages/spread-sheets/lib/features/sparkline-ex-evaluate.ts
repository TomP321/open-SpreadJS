import { asRecord } from '../object-access.ts';
import type { SparklineExObject } from './sparkline-ex-types.ts';
import type { Args, EvalContext } from '../calc/evaluate.ts';
import {
  SparklineExValue,
  isError,
  ReferenceValue,
  CalcArray,
  raise,
  ErrorCode,
} from '../calc/values.ts';
import type { Value } from '../calc/values.ts';
import { specFor } from './sparkline-ex-specs.ts';
import { EngineSlots } from './sparkline-ex-slots.ts';
import { VALIDATORS } from './sparkline-ex-validators.ts';
import { anchorRowHasData } from './sparkline-ex-validator-helpers.ts';
import { recordFor } from './sparkline-ex-records.ts';
export function evaluateFormulaFor(
  owner: SparklineExObject,
  args: Args,
  ctx: EvalContext,
): SparklineExValue | Value {
  // Custom ES5 constructors may carry the dynamically assigned formula name.
  const name =
    owner._name ??
    (owner.constructor as { sparklineFunctionName?: string })
      .sparklineFunctionName;
  const spec = name ? specFor.get(name) : undefined;
  if (!spec) {
    // A user registration: its own `createFunction().evaluate` builds the value.
    const fn = owner.createFunction();
    const raw: unknown[] = [];
    for (let index = 0; index < args.count; index++) raw.push(args.safe(index));
    const value = fn ? fn.evaluate(...raw) : {};
    return new SparklineExValue(
      String(name ?? owner.typeName ?? ''),
      value instanceof SparklineExValue ? value.value : (asRecord(value) ?? {}),
    );
  }
  const slots = new EngineSlots(args);
  // TASK 124 (measured): MONTH/YEAR/PROGRESS propagate an error operand (including a
  // single-cell reference to an error cell): MONTHSPARKLINE(D1,1,2) -> #DIV/0!.
  if (
    spec.name === 'MONTHSPARKLINE' ||
    spec.name === 'YEARSPARKLINE' ||
    spec.name === 'PROGRESSSPARKLINE'
  )
    for (let index = 0; index < args.count; index++) {
      const value = args.safe(index);
      if (isError(value)) return value;
      if (value instanceof ReferenceValue && value.areas.length === 1) {
        const area = value.areas[0]!;
        if (area.r1 === area.r2 && area.c1 === area.c2) {
          // The reference host type does not expose the optional raw-value hook.
          const cell = (
            area.sheet as { _fastValue?: (r: number, c: number) => unknown }
          )._fastValue?.(area.r1, area.c1);
          if (isError(cell)) return cell;
        }
      }
    }
  // TASK 124 (measured): LINESPARKLINE/COLUMNSPARKLINE/WINLOSSSPARKLINE answer 0 when the
  // data slot is a plain scalar (LINESPARKLINE(1,2,3) -> 0) and an object for a reference.
  if (
    spec.name === 'LINESPARKLINE' ||
    spec.name === 'COLUMNSPARKLINE' ||
    spec.name === 'WINLOSSSPARKLINE'
  ) {
    const first = args.safe(0);
    if (!(first instanceof ReferenceValue) && !(first instanceof CalcArray))
      return 0;
  }
  const validate = VALIDATORS[spec.name];
  if (validate && !validate(slots, ctx, anchorRowHasData(ctx)))
    raise(ErrorCode.value);
  return new SparklineExValue(spec.name, recordFor(spec.name, slots, ctx));
}
