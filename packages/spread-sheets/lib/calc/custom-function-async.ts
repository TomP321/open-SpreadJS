import { Function } from './custom-function.ts';

/** Modalità di pianificazione richiesta per la valutazione asincrona. @remarks Non implementato: la pianificazione asincrona non è disponibile. */
export enum AsyncFunctionEvaluateMode {
  onRecalculation = 0,
  calculateOnce = 1,
  onInterval = 2,
}

/**
 * Conserva il contesto del chiamante e inoltra i risultati a una callback registrata.
 * @remarks Non implementato: il valutatore delle formule non collega l'esecuzione delle funzioni personalizzate asincrone.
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
  /** Inoltra il valore alla callback corrente, oppure non fa nulla se non è registrata. */
  setAsyncResult(value: unknown): void {
    this.callback?.(value);
  }
}

/**
 * Classe base delle funzioni personalizzate che espone hook per risultati asincroni.
 * @remarks Non implementato nella valutazione delle formule: il core chiama evaluate, non evaluateAsync.
 */
export class AsyncFunction extends Function {
  /** Segnaposto per il risultato in attesa (null di default); non usato dal valutatore. */
  defaultValue(): unknown {
    return null;
  }
  /** @remarks Solo punto di override; non invocato dal valutatore delle formule del core. */
  evaluateAsync(_context: AsyncEvaluateContext, _args: unknown): unknown {
    return undefined;
  }
  /** Modalità di pianificazione richiesta; non viene eseguita alcuna pianificazione. */
  evaluateMode(): AsyncFunctionEvaluateMode {
    return AsyncFunctionEvaluateMode.onRecalculation;
  }
  /** Intervallo richiesto; non viene avviato alcun timer periodico. */
  interval(): number {
    return 0;
  }
}
