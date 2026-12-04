import type { DesignerApi as Designer } from '../designer-api.ts';
import type { WorkbookEvents } from './event-types.ts';

export function bindRefreshEvents(d: Designer, events: WorkbookEvents): void {
  const schedule = (): void => { d.invalidate(); };
  const types = [
    events.SelectionChanged, events.ActiveSheetChanged, events.ValueChanged, events.CellChanged,
    events.RangeChanged, events.SheetChanged, events.RowChanged, events.ColumnChanged,
    events.EditEnded, events.EditStarting, events.ClipboardChanged,
    events.FloatingObjectSelectionChanged, events.FloatingObjectChanged, events.FloatingObjectRemoved, events.FloatingObjectLoaded,
    // TASK 147 (battery panels.comments): a raw-API threaded-comment change updates the docked
    // comment panel live on the trial; ours stayed on "No comments" because the panel only
    // re-reads on invalidate, so the change event must drive it.
    events.ThreadedCommentChanged,
    // Pivot changes repaint the contextual ribbon, the docked panel and the Active Field box (TASK 47).
    events.PivotTableChanged, events.PivotTableChanging,
    // TASK 147 (battery nameBox.base): a PROGRAMMATIC setActiveCell moves the active cell with no
    // public selection event — the core announces it only through `EnterCellInternal`, and the trial
    // re-reads the name box + formula bar from it. Without this listener ours kept showing a stale
    // "B2" after the sheet moved the active cell programmatically (the trial showed the new "E4").
    (events as unknown as { EnterCellInternal?: string }).EnterCellInternal,
    // TASK 159 (name box probe `.probe/f159/nb9o.mjs` vs `nb9.mjs`): a programmatic `setSelection` that moves the
    // active cell announces only `ActiveCellChanged` — the trial's name box follows it at once, ours kept the old text.
    (events as unknown as { ActiveCellChanged?: string }).ActiveCellChanged,
    // TASK 158 (battery `zoom_label`/`zoom_wheel`): the trial's status bar (value + slider knob)
    // follows EVERY zoom change — the grid's Ctrl+wheel gesture and the public `sheet.zoom()`
    // included — so the internal zoom announcement has to invalidate the Designer too.
    (events as unknown as { ZoomChangedInternal?: string }).ZoomChangedInternal,
  ].filter((name): name is string => Boolean(name));
  for (const type of types) {
    const handler = (): void => schedule();
    try { d.getWorkbook().bind(type, handler); d._workbookHandlers.push([type, handler]); } catch { /* ignore */ }
  }
}
