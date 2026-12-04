import { Args } from './evaluate-args.ts';
import { type EvalContext } from './evaluate-types.ts';
import { Value } from './values.ts';

export interface BuiltinFunction {
  name: string;
  min: number;
  max: number;
  /** Function implements its own lazy argument handling. */
  lazy?: boolean;
  evaluate(args: Args, ctx: EvalContext): Value;
  /** Argument evaluation context override for array-consuming functions. */
  arrayArgs?: boolean;
  volatile?: boolean;
}

const BUILTINS = new Map<string, BuiltinFunction>();

export function registerFunction(fn: BuiltinFunction): void {
  BUILTINS.set(fn.name.toUpperCase(), fn);
}

export function registerFunctions(list: BuiltinFunction[]): void {
  for (const fn of list) registerFunction(fn);
}

export function getBuiltin(name: string): BuiltinFunction | undefined {
  return BUILTINS.get(name.toUpperCase());
}

export function builtinNames(): string[] {
  return [...BUILTINS.keys()].sort();
}

/** All registered built-ins in registration order (public `findGlobalFunction('')` parity). */
export function builtinList(): BuiltinFunction[] {
  return [...BUILTINS.values()];
}
