import type { DesignerApi as Designer } from '../designer-api.ts';
import type { WorkbookEvents } from './event-types.ts';

export function bindFileModifiedEvents(
  d: Designer,
  events: WorkbookEvents,
): void {
  // TASK 128: backstage New/Open/Import confirm when "current file has been modified" — any
  // content/style change after the last file operation marks it (the trial marks it too when
  // the app edited the workbook through the public API, probe `.probe/t128-probe21.json`).
  // Changes while the designer itself runs a file operation are ignored (load events).
  const markFileModified = (): void => {
    if (!d._fileOperation) d._fileModified = true;
  };
  for (const type of [
    events.CellChanged,
    events.RowChanged,
    events.ColumnChanged,
    events.RangeChanged,
    events.RowHeightChanged,
    events.ColumnWidthChanged,
    events.ClipboardPasted,
    events.DragFillBlockCompleted,
    events.FloatingObjectChanged,
    events.FloatingObjectRemoved,
  ]) {
    try {
      d.getWorkbook().bind(type, markFileModified);
      d._workbookHandlers.push([type, markFileModified]);
    } catch {
      /* ignore */
    }
  }
}
