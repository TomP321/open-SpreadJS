import type { InteractionState } from './interaction-state.ts';
export const interactionAutoSumMethods = {
  /**
   * TASK 157 item 4 (`.probe/t157/k13-altsum.mjs`, measured on the 19.2.5 trial): Alt+= is the
   * AutoSum chord. The trial does NOT commit — it opens the cell editor with the summed range
   * typed in (B13 under B1:B12 → the bar/editor shows `=SUM(B1:B12)`, the cell stays empty until
   * Enter, which commits and moves down like any other edit). The keyboard chord sums the numeric
   * run directly ABOVE the active cell only: H4 (empty column H, numbers A4:G4 in its row) stays
   * untouched and nothing opens (`.probe/t157/k44-comment-link.mjs` F-stage, 19.2.5 trial: the bar
   * keeps the cell text, `isEditing()` false, no formula). The RIBBON AutoSum family additionally
   * accepts the run to the LEFT (TASK 75/108 trial command measurements) — callers that want it
   * pass `allowLeftRun`.
   */
  /** Supervisor completion (2026-12-02): `insertSumFunction` with an explicit formula types it into
   *  the active cell's editor (the replay path of the AutoSum chord). */
  insertSumFormula(row: number, col: number, formula: string): boolean {
    const s = this.view.sheet;
    if (!s) return false;
    if (s.getActiveRowIndex() !== row || s.getActiveColumnIndex() !== col)
      s.setActiveCell(row, col);
    this.startEdit(false, formula);
    return !!this.editing;
  },
  insertAutoSumChord(fnName = 'SUM', allowLeftRun = false): void {
    const s = this.view.sheet;
    if (!s) return;
    const row = s.getActiveRowIndex(),
      col = s.getActiveColumnIndex();
    if (row < 0 || col < 0) return;
    const isNumber = (r: number, c: number): boolean =>
      typeof s.getValue(r, c) === 'number';
    const target = s.getValue(row, col);
    if (!(target === null || target === undefined || target === '')) return;
    let from: [number, number] | undefined, to: [number, number] | undefined;
    let up = 0;
    while (row - 1 - up >= 0 && isNumber(row - 1 - up, col)) up++;
    if (up > 0) {
      from = [row - up, col];
      to = [row - 1, col];
    } else if (allowLeftRun) {
      let left = 0;
      while (col - 1 - left >= 0 && isNumber(row, col - 1 - left)) left++;
      if (left > 0) {
        from = [row, col - left];
        to = [row, col - 1];
      }
    }
    if (!from || !to) return;
    const label = (index: number): string => {
      let out = '';
      for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
        out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
      return out;
    };
    const address = (r: number, c: number): string => `${label(c)}${r + 1}`;
    this.startEdit(
      false,
      `=${fnName}(${address(from[0], from[1])}:${address(to[0], to[1])})`,
    );
  },
} satisfies ThisType<InteractionState>;
export interface InteractionAutoSumApi {
  /**
   * TASK 157 item 4 (`.probe/t157/k13-altsum.mjs`, measured on the 19.2.5 trial): Alt+= is the
   * AutoSum chord. The trial does NOT commit — it opens the cell editor with the summed range
   * typed in (B13 under B1:B12 → the bar/editor shows `=SUM(B1:B12)`, the cell stays empty until
   * Enter, which commits and moves down like any other edit). The keyboard chord sums the numeric
   * run directly ABOVE the active cell only: H4 (empty column H, numbers A4:G4 in its row) stays
   * untouched and nothing opens (`.probe/t157/k44-comment-link.mjs` F-stage, 19.2.5 trial: the bar
   * keeps the cell text, `isEditing()` false, no formula). The RIBBON AutoSum family additionally
   * accepts the run to the LEFT (TASK 75/108 trial command measurements) — callers that want it
   * pass `allowLeftRun`.
   */
  /** Supervisor completion (2026-12-02): `insertSumFunction` with an explicit formula types it into
   *  the active cell's editor (the replay path of the AutoSum chord). */
  insertSumFormula(row: number, col: number, formula: string): boolean;
  insertAutoSumChord(fnName?: string, allowLeftRun?: boolean): void;
}
