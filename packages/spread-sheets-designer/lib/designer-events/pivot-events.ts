import type { DesignerApi as Designer } from '../designer-api.ts';
import { pivotFieldListFollowSelection } from './pivot-follow.ts';
import type { WorkbookEvents } from './event-types.ts';

export function bindPivotEvents(d: Designer, events: WorkbookEvents): void {
  /* TASK 77 (trial measurements on apps/designer-compare, see `pivotFieldListFollowSelection`
   * above for the full rule): the docked pivot Field List panel follows the selection while its
   * follow mode is armed; a sheet switch re-reads the new sheet's selection the same way. */
  const pivotFieldListAutoShow = (): void => pivotFieldListFollowSelection(d);
  // TASK 147 (battery panels.pivot): a PROGRAMMATIC active-cell move onto a pivot opens the Field
  // List on the trial, and that path announces itself only via EnterCellInternal (no public
  // SelectionChanged), so the auto-show must listen to it too.
  for (const type of [events.SelectionChanged, events.ActiveSheetChanged, (events as unknown as { EnterCellInternal?: string }).EnterCellInternal].filter((name): name is string => Boolean(name))) {
    try { d.getWorkbook().bind(type, pivotFieldListAutoShow); d._workbookHandlers.push([type, pivotFieldListAutoShow]); } catch { /* ignore */ }
  }
}
