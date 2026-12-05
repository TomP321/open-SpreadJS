import { lastTouchContext, type TouchContext } from './context.ts';

/** Separatore verticale tra le voci di comando touch; una callback opzionale senza argomenti ne controlla la visibilità a ogni disegno. */
export class TouchToolStripSeparator {
  /** @internal Assigned by the strip at add time (`separator<N>`); `null` = unassigned. */
  _name: string | null = null;
  private _context: TouchContext | undefined;
  /** @internal visibility gate (constructor arg 1), same semantics as item `canExecute`. */
  _canExecute?: () => boolean;

  constructor(canExecute?: unknown) {
    this._context = lastTouchContext;
    // The runtime function check cannot infer the no-argument visibility gate signature.
    if (typeof canExecute === 'function')
      this._canExecute = canExecute as () => boolean;
  }

  /**
   * Unassigned separators report the workbook's next separator index without
   * consuming it; the strip assigns the final name at add time (probe
   * `touch5:standalone-sep`: peek `separator2`, after add `separator2`).
   */
  name(): string {
    if (this._name !== null) return this._name;
    const next = this._context ? this._context.separators : 1;
    return `separator${next}`;
  }

  /** @internal */
  _visible(): boolean {
    return this._canExecute ? this._canExecute() !== false : true;
  }
}
