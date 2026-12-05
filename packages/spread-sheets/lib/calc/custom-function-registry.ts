import { Function } from './custom-function.ts';
import { type BuiltinFunction, builtinList, getBuiltin } from './evaluate.ts';

const globalFunctions = new Map<string, Function>();

/**
 * Register or replace a function for all workbooks using a case-insensitive name.
 * @returns The supplied function instance. Already parsed cell formulas retain earlier bindings until rebuilt.
 */
export function defineGlobalCustomFunction(name: string, fn: Function): Function {
  globalFunctions.set(name.toUpperCase(), fn);
  return fn;
}

/** TASK 124: the trial's `findGlobalFunction('')` answers with EVERY global
 * function — the built-in ones included — as `Function`-shaped objects
 * carrying `name`/`minArgs`/`maxArgs`. Built-ins get lazily wrapped adapters
 * (same adapter instance per name). `findGlobalFunction(name)` answers with a
 * custom function when registered, otherwise the built-in adapter, otherwise
 * undefined (the trial returns undefined for unknown names too).
 */
const builtinAdapters = new Map<string, Function>();

function builtinAdapter(builtIn: BuiltinFunction): Function {
  let adapter = builtinAdapters.get(builtIn.name);
  if (!adapter) {
    adapter = new Function(builtIn.name, builtIn.min, builtIn.max);
    // The public adapter forwards raw arguments and no evaluator context; the internal
    // builtin signature requires both typed calc arguments and a context.
    adapter.evaluate = (...args: unknown[]) =>
      builtIn.evaluate(args as never, undefined as never);
    builtinAdapters.set(builtIn.name, adapter);
  }
  return adapter;
}

/**
 * Find a custom function first, then a built-in adapter, ignoring name case.
 * With no name (or an empty name), return both registries as a list.
 * @returns Function, list, or undefined for an unknown name.
 * @remarks Built-in adapters expose metadata; direct evaluate calls lack a spreadsheet evaluation context.
 */
export function findGlobalFunction(name?: string): Function | Function[] | undefined {
  if (!name) return [...builtinList().map(builtinAdapter), ...globalFunctions.values()];
  const upper = name.toUpperCase();
  return globalFunctions.get(upper) ?? builtinAdapterIfBuiltin(upper);
}

function builtinAdapterIfBuiltin(name: string): Function | undefined {
  const builtIn = getBuiltin(name);
  return builtIn ? builtinAdapter(builtIn) : undefined;
}

/**
 * Remove one custom registration (case-insensitive), or clear the custom registry
 * when no name is supplied. Built-ins remain; rebuild formulas to discard cached bindings.
 */
export function removeGlobalFunction(name?: string): void {
  if (!name) globalFunctions.clear();
  else globalFunctions.delete(name.toUpperCase());
}

export function getGlobalFunction(name: string): Function | undefined {
  return globalFunctions.get(name.toUpperCase());
}
