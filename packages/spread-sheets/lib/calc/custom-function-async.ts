import { Function } from './custom-function.ts';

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
