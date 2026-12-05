import { instanceProperties } from '../not-implemented.ts';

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

/**
 * The trial's `addCustomFunction` rejects anything that is not a registered
 * function object - `wb.addCustomFunction('NAME', fn, 1, 1)` (the pre-15 legacy
 * form) throws `invalid custom function`.
 */
export function assertCustomFunction(fn: unknown): void {
  // Inspect structural custom functions without a class check or an additional property trap.
  if (!fn || typeof fn !== 'object' || typeof (fn as { evaluate?: unknown }).evaluate !== 'function')
    throw new Error('invalid custom function');
}

/**
 * Base class for a custom formula function. Override evaluate and register the
 * instance on a sheet, workbook or the global Functions registry.
 * @remarks minArgs and maxArgs guide formula validation, not runtime argument enforcement.
 * @example
 * class Double extends GC.Spread.CalcEngine.Functions.Function {
 *   constructor() { super('DOUBLE', 1, 1); }
 *   evaluate(value: number) { return value * 2; }
 * }
 * workbook.addCustomFunction(new Double());
 */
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
  /** Return true to receive a two-dimensional matrix for this zero-based argument. */
  acceptsArray(_argIndex: number): boolean {
    return false;
  }
  /** Return true to bypass ordinary scalar coercion for this argument, including error values. */
  acceptsError(_argIndex: number): boolean {
    return false;
  }
  /** @remarks Not implemented as a gate: missing arguments reach evaluate regardless of this flag. */
  acceptsMissingArgument(_argIndex: number): boolean {
    return false;
  }
  /** Return true to receive the engine reference itself rather than its cell value. */
  acceptsReference(_argIndex: number): boolean {
    return false;
  }
  description(): IFunctionDescription {
    return this.functionDescription ?? { description: '', parameters: [] };
  }
  /** Implement the calculation here; exceptions from user code become cell errors. */
  evaluate(..._args: unknown[]): unknown {
    return undefined;
  }
  /** For lazy branches, return the zero-based argument to evaluate from the test value, or -1. */
  findBranchArgument(_test: unknown): number {
    return -1;
  }
  /** Zero-based test argument evaluated first when isBranch returns true. */
  findTestArgument(): number {
    return 0;
  }
  /** Enable lazy evaluation of the test and selected branch only. */
  isBranch(): boolean {
    return false;
  }
  /** When true, evaluate receives a context object before the formula arguments. */
  isContextSensitive(): boolean {
    return false;
  }
  /** Mark formulas using this function as volatile during dependency registration. */
  isVolatile(): boolean {
    return false;
  }
  /** @remarks Calculation worker execution is not implemented by the core. */
  supportCalcWorker(): boolean {
    return false;
  }
}

// TASK 102: `name`/`minArgs`/`maxArgs`/`typeName` are declared data properties; the standard
// lazy prototype accessors keep the member descriptors on the class, and every instance stores
// its own values from the constructor.
instanceProperties(Function, 'name', 'minArgs', 'maxArgs', 'typeName');
