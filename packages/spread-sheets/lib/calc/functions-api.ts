/**
 * Public custom function API (GC.Spread.CalcEngine.Functions.*).
 */
import { CalcError, CalcArray, Value } from './values.ts';
import { instanceProperties } from '../not-implemented.ts';
import { builtinList, getBuiltin, type BuiltinFunction } from './evaluate.ts';

export interface IFunctionDescription {
  description: string;
  parameters: { name: string; repeatable?: boolean; optional?: boolean }[];
}

/** Structural interface the engine uses for custom functions. */
export interface CalcFunction {
  name: string;
  minArgs: number;
  maxArgs: number;
  evaluate(...args: unknown[]): unknown;
  acceptsArray?(argIndex: number): boolean;
  acceptsError?(argIndex: number): boolean;
  acceptsReference?(argIndex: number): boolean;
  acceptsMissingArgument?(argIndex: number): boolean;
  isBranch?(): boolean;
  isContextSensitive?(): boolean;
  isVolatile?(): boolean;
  findTestArgument?(): number;
  findBranchArgument?(result: unknown): number;
  evaluateMode?(): number;
  interval?(): number;
}

const globalFunctions = new Map<string, Function>();

/**
 * The trial's `addCustomFunction` rejects anything that is not a registered
 * function object - `wb.addCustomFunction('NAME', fn, 1, 1)` (the pre-15 legacy
 * form) throws `invalid custom function`.
 */
export function assertCustomFunction(fn: unknown): void {
  if (!fn || typeof fn !== 'object' || typeof (fn as { evaluate?: unknown }).evaluate !== 'function')
    throw new Error('invalid custom function');
}

/** Represents a user defined (or built-in style) spreadsheet function. */
export class Function {
  name: string;
  minArgs: number;
  maxArgs: number;
  typeName = 'Function';
  private readonly functionDescription?: IFunctionDescription;
  constructor(name = '', minArgs = 0, maxArgs = 0, description?: IFunctionDescription) {
    this.name = name ?? '';
    this.minArgs = minArgs;
    this.maxArgs = maxArgs;
    this.functionDescription = description;
  }
  acceptsArray(_argIndex: number): boolean {
    return false;
  }
  acceptsError(_argIndex: number): boolean {
    return false;
  }
  acceptsMissingArgument(_argIndex: number): boolean {
    return false;
  }
  acceptsReference(_argIndex: number): boolean {
    return false;
  }
  description(): IFunctionDescription {
    return this.functionDescription ?? { description: '', parameters: [] };
  }
  evaluate(..._args: unknown[]): unknown {
    return undefined;
  }
  findBranchArgument(_test: unknown): number {
    return -1;
  }
  findTestArgument(): number {
    return 0;
  }
  isBranch(): boolean {
    return false;
  }
  isContextSensitive(): boolean {
    return false;
  }
  isVolatile(): boolean {
    return false;
  }
  supportCalcWorker(): boolean {
    return false;
  }
}

export enum AsyncFunctionEvaluateMode {
  onRecalculation = 0,
  calculateOnce = 1,
  onInterval = 2,
}

/** Context handed to asynchronous custom functions. */
export class AsyncEvaluateContext {
  private callback?: (value: unknown) => void;
  constructor(readonly context: unknown) {
    void context;
  }
  /** Registers the callback used when the async result becomes available. */
  _setCallback(callback: (value: unknown) => void): void {
    this.callback = callback;
  }
  setAsyncResult(value: unknown): void {
    this.callback?.(value);
  }
}

export class AsyncFunction extends Function {
  defaultValue(): unknown {
    return null;
  }
  evaluateAsync(_context: AsyncEvaluateContext, _args: unknown): unknown {
    return undefined;
  }
  evaluateMode(): AsyncFunctionEvaluateMode {
    return AsyncFunctionEvaluateMode.onRecalculation;
  }
  interval(): number {
    return 0;
  }
}

// TASK 102: `name`/`minArgs`/`maxArgs`/`typeName` are declared data properties; the standard
// lazy prototype accessors keep the member descriptors on the class, and every instance stores
// its own values from the constructor.
instanceProperties(Function, 'name', 'minArgs', 'maxArgs', 'typeName');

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
    adapter.evaluate = (...args: unknown[]) =>
      builtIn.evaluate(args as never, undefined as never);
    builtinAdapters.set(builtIn.name, adapter);
  }
  return adapter;
}

export function findGlobalFunction(name?: string): Function | Function[] | undefined {
  if (!name) return [...builtinList().map(builtinAdapter), ...globalFunctions.values()];
  const upper = name.toUpperCase();
  return globalFunctions.get(upper) ?? builtinAdapterIfBuiltin(upper);
}
function builtinAdapterIfBuiltin(name: string): Function | undefined {
  const builtIn = getBuiltin(name);
  return builtIn ? builtinAdapter(builtIn) : undefined;
}
export function removeGlobalFunction(name?: string): void {
  if (!name) globalFunctions.clear();
  else globalFunctions.delete(name.toUpperCase());
}
export function getGlobalFunction(name: string): Function | undefined {
  return globalFunctions.get(name.toUpperCase());
}

export { CalcArray, CalcError };
export type { Value };
