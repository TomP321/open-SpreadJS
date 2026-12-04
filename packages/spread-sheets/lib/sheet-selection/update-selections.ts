import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import { _expandSelectionToSpans } from './merged-spans.ts';
import { _sameRanges, announceSelectionPresence } from './presence.ts';
import { Events } from '../events.ts';

export function updateSelections(sheet: Worksheet, selections: Range[], byUser: boolean | 'silent' = false): boolean {
    // TASK 161 (`.probe/t161/hdr5.mjs`): a selection move repaints the row/column HEADERS (their highlight), which the
    // incremental dirty-row paint skips — `setValue(...)` followed by `setSelection(...)` in the same frame left the old
    // header highlight on screen. Selection changes always repaint the whole viewport.
    sheet.parent?._renderer()?.requestFullPaint();
    const expanded = _expandSelectionToSpans(sheet, selections);
    const oldSelections = sheet.getSelections();
    // TASK 134 battery 6 (`batt6.setSelection`, `batt6b.setSelection`, probes `setselection600`/
    // `hosted.setSelection600`): the trial fires the cancellable public selection pair ONLY for
    // user-driven selections; a programmatic `setSelection`/`updateSelections`/`setActiveCell`
    // moves the selection without `SelectionChanging`/`SelectionChanged` (only its internal
    // presence bookkeeping and — hosted sheets only — `ActiveCellChanged`, see `setSelection`).
    // TASK 138 (battery `s-shift-space`/`s-ctrl-a-*`/`s-ctrl-shift-end`/`s-ctrl-shift-right`):
    // keyboard COMMAND selections (Shift/Ctrl+Space, Ctrl+A, Ctrl+Shift+End/Home, Ctrl+Shift+
    // arrows) are user input but the trial fires NO public selection pair for them either — the
    // `silent` mode gives exactly that bookkeeping-only update.
    if (byUser !== true) {
      const changedSelections = !_sameRanges(oldSelections, expanded);
      sheet.selections = expanded;
      // TASK 134 battery 6 (`batt6.setSelection`): the trial's programmatic selection change
      // announces itself only through the runtime-internal presence pair.
      if (changedSelections) announceSelectionPresence(sheet, oldSelections, sheet.getSelections());
      sheet.batch.invalidate();
      return true;
    }
    // TASK 138 (battery `s-shift-page-down`/`n-arrow-right-merged`, Windows): the trial reports the
    // span-EXPANDED range in `SelectionChanging` (a page extension over the merged C10:D11 announces
    // newSelections 2,2,29,2 — the merged column included), not the raw requested range.
    const info = {
      sheet: sheet,
      sheetName: sheet.sheetName,
      oldSelections: oldSelections,
      newSelections: expanded,
      cancel: false,
    };
    sheet._emit(Events.SelectionChanging, info);
    if (info.cancel) return false;
    // TASK 127 (`.probe/t127` paired click probe): clicking the already-selected cell fires
    // CellClick but NOT SelectionChanged on the trial — an unchanged range is deduplicated.
    const same = _sameRanges(sheet.selections, expanded);
    sheet.selections = expanded;
    if (!same) {
      sheet._emit(Events.SelectionChanged, {
        sheet: sheet,
        sheetName: sheet.sheetName,
        oldSelections: info.oldSelections,
        newSelections: sheet.getSelections(),
        byUser,
      });
    }
    sheet.batch.invalidate();
    return true;
}
