import { Args, EvalContext } from '../evaluate.ts';
import { Value } from '../values.ts';

// ---------------------------------------------------------------------------
// Function definition helpers
// ---------------------------------------------------------------------------
export interface DefinedFunction {
  name: string;
  min: number;
  max: number;
  evaluate(args: Args, ctx: EvalContext): Value;
  lazy?: boolean;
  volatile?: boolean;
}

export function define(
  name: string,
  min: number,
  max: number,
  evaluate: (args: Args, ctx: EvalContext) => Value,
  extra: { lazy?: boolean; volatile?: boolean } = {},
): DefinedFunction {
  return { name, min, max, evaluate, ...extra };
}

/** Number of a scalar argument, raising on errors. */
export function num(args: Args, index: number): number {
  return args.number(index);
}

export function str(args: Args, index: number): string {
  return args.text(index);
}

export function bool(args: Args, index: number): boolean {
  return args.boolean(index);
}

export function int(args: Args, index: number): number {
  return Math.trunc(args.number(index));
}
