import type { Function as CalcFunctionObject } from '../calc/functions-api.ts';
import type { JsonRecord } from '../serialization.ts';
import type { Args, EvalContext } from '../calc/evaluate.ts';
import type { SparklineExValue } from '../calc/values.ts';
import type { Value } from '../calc/values.ts';
/**
 * Base class of the small-chart formula sparklines. The trial's SparklineEx is
 * a plain (ES5) constructor, so user subclasses can use the documented
 * `SparklineEx.apply(this, arguments)` + prototype pattern; we implement it the
 * same way. Built-in subclasses carry their formula name on the constructor.
 */
export interface SparklineExObject {
  /** User subclasses add their own data fields (trial `SparklineEx.apply`). */
  [key: string]: unknown;
  typeName: string;
  /** Internal formula-function name reported by `name()`. */
  _name?: string;
  createFunction(): CalcFunctionObject | null;
  name(): string | undefined;
  paint(
    context: CanvasRenderingContext2D,
    value: unknown,
    x: number,
    y: number,
    width: number,
    height: number,
  ): void;
  toJSON(): JsonRecord;
  fromJSON(settings: object): void;
  /** Engine evaluation of this class's built-in formula function. */
  evaluateFormula(args: Args, ctx: EvalContext): SparklineExValue | Value;
}

export type SparklineExConstructor = {
  new (): SparklineExObject;
  prototype: SparklineExObject;
  sparklineFunctionName?: string;
} & Record<string, unknown>;
