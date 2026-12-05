import { Function as CalcFunctionObject } from '../calc/functions-api.ts';
import type { SparklineFunctionSpec } from './sparkline-ex-specs.ts';
import { recordFor } from './sparkline-ex-records.ts';
import { ListSlots } from './sparkline-ex-slots.ts';
import { FLAG_SLOTS } from './sparkline-ex-specs.ts';
/** The `GC.Spread.CalcEngine.Functions.Function` object a class registers. */
export class SparklineFunction extends CalcFunctionObject {
  constructor(spec: SparklineFunctionSpec) {
    super(spec.name, spec.min, spec.max);
    // The trial's sparkline function objects report an empty typeName.
    Object.defineProperty(this, 'typeName', {
      value: '',
      writable: true,
      enumerable: true,
      configurable: true,
    });
    functionFlags.set(this, spec);
    const evaluate = (...args: unknown[]): unknown =>
      recordFor(spec.name, new ListSlots(args), undefined);
    Object.defineProperty(this, 'evaluate', {
      value: evaluate,
      writable: true,
      enumerable: true,
      configurable: true,
    });
  }
  override acceptsArray(index: number): boolean {
    return slotOf(functionFlags.get(this)!.acceptsArray, index);
  }
  override acceptsReference(index: number): boolean {
    return slotOf(functionFlags.get(this)!.acceptsReference, index);
  }
  override isContextSensitive(): boolean {
    return functionFlags.get(this)!.contextSensitive === true;
  }
}
const functionFlags = new WeakMap<SparklineFunction, SparklineFunctionSpec>();
function slotOf(flags: boolean[] | undefined, index: number): boolean {
  return index < FLAG_SLOTS && (flags?.[index] ?? false) === true;
}
