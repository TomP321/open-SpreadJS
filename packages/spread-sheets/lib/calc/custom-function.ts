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

// TASK 102: `name`/`minArgs`/`maxArgs`/`typeName` are declared data properties; the standard
// lazy prototype accessors keep the member descriptors on the class, and every instance stores
// its own values from the constructor.
instanceProperties(Function, 'name', 'minArgs', 'maxArgs', 'typeName');
