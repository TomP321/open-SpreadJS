import type { CalcEngineManualState } from './engine-manual-state.ts';

export interface EngineManualModeMethods {
  /**
   * `true` while the engine still holds queued work: cells marked dirty by a
   * change that arrived while the calculation service was suspended (an external
   * workbook value, a rebuilt formula) or cells inside a calculation cycle.
   */
  hasPendingWork(): boolean;
  /** Leaves manual mode: the trial keeps the stale values and does not recalculate by itself. */
  setManual(on: boolean): void;
}

export const engineManualModeMethods: EngineManualModeMethods &
  ThisType<CalcEngineManualState> = {
  hasPendingWork(): boolean {
    return this.pending.length > 0 || this.cycleCells.size > 0;
  },

  setManual(on: boolean): void {
    if (this.manual === on) return;
    this.manual = on;
    this.manualDirty.clear();
  },
};
