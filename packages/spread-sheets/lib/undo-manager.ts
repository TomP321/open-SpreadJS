import type { HistoryEntry, CommandOptions } from './command-types.ts';

/**
 * History of reversible commands, normally accessed through a workbook.
 * Direct model writes are not automatically recorded as commands.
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
  /** Checks whether the redo stack contains entries, not whether operations are enabled. */
  canRedo(): boolean {
    return this.redos.length > 0;
  }
  /** Checks whether the undo stack contains entries, even when allowUndo is false. */
  canUndo(): boolean {
    return this.undos.length > 0;
  }
  clear(): void {
    this.undos = [];
    this.redos = [];
  }
  /** Returns a new array of the recorded option objects, oldest entry first. */
  getRedoStack(): CommandOptions[] {
    return this.redos.map((e) => e.options);
  }
  /** Returns a new array of recorded options, with the most recent entry last. */
  getUndoStack(): CommandOptions[] {
    return this.undos.map((e) => e.options);
  }
  /** Gets or sets the undo entry limit; setting it trims old undo entries immediately. */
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
  /** Replays the latest undo entry; returns true for an empty or disabled history. */
  undo(): boolean {
    return this.run(this.undos, this.redos, 'undo') as unknown as boolean;
  }
  /** Replays the latest redo entry; returns true for an empty or disabled history. */
  redo(): boolean {
    return this.run(this.redos, this.undos, 'redo') as unknown as boolean;
  }
  private run(from: HistoryEntry[], to: HistoryEntry[], operation: 'undo' | 'redo'): unknown {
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
