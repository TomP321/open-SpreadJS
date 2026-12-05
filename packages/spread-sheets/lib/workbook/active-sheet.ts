import { Events } from '../events.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function activateWorksheet(
  this: Workbook,
  index: number,
  silent: boolean,
): void {
  const state = workbookState(this);
  if (state.destroyed) return; // TASK 127: a no-op after destroy in the reference, not a throw.
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= this.sheets.length ||
    index === state.active
  )
    return;
  // TASK 157 (`.probe/t157/k2f-hide-rule.mjs`): the trial ignores an activation of a HIDDEN
  // sheet — `setActiveSheetIndex(hiddenIndex)` leaves the previous active sheet in place.
  if (!this.sheets[index].settings.visible) return;
  const oldSheet = this.getActiveSheet(),
    newSheet = this.getSheet(index);
  if (!silent) {
    const info = { oldSheet, newSheet, cancel: false };
    this._emit(Events.ActiveSheetChanging, info);
    if (info.cancel) return;
  }
  state.active = index;
  /* TASK 138 (battery `n-ctrl-page-down`, Windows; the `official-model` fixture): activating a
   * sheet materializes its area default styles in the sheet JSON — Ctrl+PageDown to a never
   * opened sheet makes its three `defaultDataNode` records (with the style record's value-less
   * `name`/`fontForColumnWidth` members) appear in `toJSON()`, and the fixture's
   * `addSheet`+`setActiveSheetIndex` sheet carries them head-less too. The sheet left behind
   * stays materialized (its records keep serializing). */
  newSheet._openDefaultNodes();
  if (oldSheet) oldSheet._openDefaultNodes();
  state._syncSheetSelection();
  if (!silent) this._emit(Events.ActiveSheetChanged, { oldSheet, newSheet });
  /* TASK 157 (`.probe/t157/k6c-namebox.mjs`): the trial's Ctrl+PgUp/PgDn switch is silent on the
   * PUBLIC events (TASK 138) yet the Designer chrome — name box and formula bar — still follows
   * the new sheet's active cell, so the notification travels on the internal event the hosted
   * UI listens to (the core's own `EnterCellInternal` plays the same role for a cell move). */
  this._emit(Events.ActiveSheetChangedInternal, { oldSheet, newSheet });
  state.renderer?.a11ySync(); // TASK 130: announce the new sheet's active cell for screen readers
  this.repaint();
}
