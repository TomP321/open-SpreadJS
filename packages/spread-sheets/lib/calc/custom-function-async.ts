import { Function } from './custom-function.ts';

/** Requested async evaluation schedule. @remarks Async scheduling is not implemented. */
export enum AsyncFunctionEvaluateMode {
  onRecalculation = 0,
  calculateOnce = 1,
  onInterval = 2,
}

/**
 * Holds the caller context and forwards results to a registered callback.
 * @remarks The formula evaluator does not wire asynchronous custom function execution.
 */
export class AsyncEvaluateContext {
  private callback?: (value: unknown) => void;
  constructor(readonly context: unknown) {
    void context;
  }
  /** Registers the callback used when the async result becomes available. */
  _setCallback(callback: (value: unknown) => void): void {
    this.callback = callback;
  }
  /** Deliver the value to the current callback, or do nothing when none is registered. */
  setAsyncResult(value: unknown): void {
    this.callback?.(value);
  }
}

/**
 * Custom function base exposing hooks for asynchronous results.
 * @remarks Not implemented in formula evaluation: the core calls evaluate, not evaluateAsync.
 */
export class AsyncFunction extends Function {
  /** Pending-result placeholder (null by default); not consumed by the evaluator. */
  defaultValue(): unknown {
    return null;
  }
  /** @remarks Override point only; not invoked by the core formula evaluator. */
  evaluateAsync(_context: AsyncEvaluateContext, _args: unknown): unknown {
    return undefined;
  }
  /** Requested scheduling mode; no scheduling is performed. */
  evaluateMode(): AsyncFunctionEvaluateMode {
    return AsyncFunctionEvaluateMode.onRecalculation;
  }
  /** Requested interval; no interval timer is installed. */
  interval(): number {
    return 0;
  }
}
