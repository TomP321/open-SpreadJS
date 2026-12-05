import type { HistoryEntry, CommandOptions } from './command-types.ts';

/**
 * Storico dei comandi annullabili, normalmente accessibile dal workbook.
 * Le scritture dirette sul modello non vengono registrate automaticamente come comandi.
 * @example
 * if (workbook.undoManager().canUndo()) workbook.undoManager().undo();
 */
export class UndoManager {
  private undos: HistoryEntry[] = [];
  private redos: HistoryEntry[] = [];
  private limit = 2147483647;
  recording = true;
  /**
   * TASK 139 (battery `g4.allowUndo_off`, official stackLens 1/1/1/1): with
   * `options.allowUndo = false` the trial keeps RECORDING undo entries (getUndoStack grows)
   * but its `undo()/redo()` become no-ops (still returning true, see `undo()` below).
   * The CommandManager installs this gate from the workbook options.
   */
  operationGate?: () => boolean;
  /** Verifica se lo storico redo contiene operazioni, non se la loro esecuzione è abilitata. */
  canRedo(): boolean {
    return this.redos.length > 0;
  }
  /** Verifica se lo storico undo contiene operazioni, anche quando allowUndo è false. */
  canUndo(): boolean {
    return this.undos.length > 0;
  }
  clear(): void {
    this.undos = [];
    this.redos = [];
  }
  /** Restituisce un nuovo array degli oggetti opzione registrati, dal meno recente. */
  getRedoStack(): CommandOptions[] {
    return this.redos.map((e) => e.options);
  }
  /** Restituisce un nuovo array delle opzioni registrate, con l'operazione più recente in fondo. */
  getUndoStack(): CommandOptions[] {
    return this.undos.map((e) => e.options);
  }
  /** Legge o imposta il limite delle operazioni undo; quando lo imposti, elimina subito le operazioni più vecchie in eccesso. */
  maxSize(): number;
  maxSize(value: number): this;
  maxSize(value?: number): number | this {
    if (value === undefined) return this.limit;
    this.limit = Math.max(0, Math.floor(value));
    this.undos.splice(0, Math.max(0, this.undos.length - this.limit));
    return this;
  }
  add(entry: HistoryEntry): void {
    if (!this.recording || !this.limit) return;
    this.undos.push(entry);
    this.redos = [];
    if (this.undos.length > this.limit) this.undos.shift();
  }
  // The trial types these as `boolean`; at runtime it reports `true` when nothing was popped
  // (empty stack or `allowUndo=false` gate) and otherwise the recorded command's own result —
  // `true` for the core built-ins, `undefined` for commands the Designer registers itself
  // (TASK 139 batteries `g2.addRows_api`, `g4.undo_on_empty`, `g4.allowUndo_off`, `dsn.*`).
  /** Annulla l'ultima operazione undo; restituisce true se lo storico è vuoto o disabilitato. */
  undo(): boolean {
    return this.run(this.undos, this.redos, 'undo') as unknown as boolean;
  }
  /** Ripete l'ultima operazione redo; restituisce true se lo storico è vuoto o disabilitato. */
  redo(): boolean {
    return this.run(this.redos, this.undos, 'redo') as unknown as boolean;
  }
  private run(
    from: HistoryEntry[],
    to: HistoryEntry[],
    operation: 'undo' | 'redo',
  ): unknown {
    if (this.operationGate && !this.operationGate()) return true; // TASK 139 `g4.allowUndo_off` (official u1/u2 ret=true)
    const entry = from.at(-1);
    if (!entry) return true; // TASK 139 `g4.undo_on_empty` (official ret=true on an empty stack)
    this.recording = false;
    try {
      const result = entry[operation]();
      if (result === false) return false;
      from.pop();
      to.push(entry);
      return result;
    } finally {
      this.recording = true;
    }
  }
}
