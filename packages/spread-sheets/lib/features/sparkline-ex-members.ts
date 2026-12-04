import { asRecord } from '../object-access.ts';
import type { SparklineExObject } from './sparkline-ex-types.ts';
import { Function as CalcFunctionObject } from '../calc/functions-api.ts';
import { specFor } from './sparkline-ex-specs.ts';
import { SparklineFunction } from './sparkline-ex-function.ts';
import type { JsonRecord } from '../serialization.ts';
import type { Args, EvalContext } from '../calc/evaluate.ts';
import { SparklineExValue } from '../calc/values.ts';
import type { Value } from '../calc/values.ts';
import { evaluateFormulaFor } from './sparkline-ex-evaluate.ts';
function createFunction(this: SparklineExObject): CalcFunctionObject | null {
  // The optional name is a static assigned on the actual ES5 constructor.
  const key = this._name ?? (this.constructor as { sparklineFunctionName?: string }).sparklineFunctionName;
  const spec = key ? specFor.get(key) : undefined;
  return spec ? new SparklineFunction(spec) : null;
}
function name(this: SparklineExObject): string | undefined {
  return this._name !== undefined ? this._name : (this.typeName || undefined);
}
function paint(this: SparklineExObject, _context: CanvasRenderingContext2D, _value: unknown, _x: number, _y: number, _width: number, _height: number): void {
  void this; /* the base paints nothing; subclasses and registrations draw their own chart */
}
function toJSON(this: SparklineExObject): JsonRecord {
  const result: JsonRecord = {};
  for (const key of Object.keys(this)) {
    const value = this[key];
    if (typeof value === 'function') continue;
    result[key] = value;
  }
  return result;
}
function fromJSON(this: SparklineExObject, settings: object): void {
  for (const [key, value] of Object.entries(asRecord(settings ?? {}))) {
    if (typeof value === 'function') continue;
    this[key] = value;
  }
}
/** Engine evaluation entry point (prototype member): delegates with `this`. */
function evaluateFormula(this: SparklineExObject, args: Args, ctx: EvalContext): SparklineExValue | Value {
  return evaluateFormulaFor(this, args, ctx);
}
export const sparklineExMembers = { createFunction, name, paint, toJSON, fromJSON, evaluateFormula };
