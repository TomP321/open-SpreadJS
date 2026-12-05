import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import { beginShapeTextEdit } from '../designer-shapes.ts';
import type { WorkbookEvents } from './event-types.ts';

/** `ButtonClicked` event args plus the cell-button `command` our core fills in. */
type ButtonClickedArgs = GC.Spread.Sheets.IButtonClickedEventArgs & {
  command?: unknown;
};

export function bindShapeAndButtonEvents(
  d: Designer,
  events: WorkbookEvents,
): void {
  // TASK 158 (battery `shape_text`): double-clicking a shape enters its inline text editor,
  // like the trial's; the core owns the hit test and announces the gesture here.
  const shapeDoubleClick = (): void => {
    beginShapeTextEdit(d);
  };
  const shapeDoubleClickType = events.ShapeDoubleClickInternal;
  if (shapeDoubleClickType) {
    try {
      d.getWorkbook().bind(shapeDoubleClickType, shapeDoubleClick);
      d._workbookHandlers.push([shapeDoubleClickType, shapeDoubleClick]);
    } catch {
      /* ignore */
    }
  }
  // A cell button (style.cellButtons) command that names a designer command runs through the designer.
  const buttonClicked = (_event: unknown, args: ButtonClickedArgs): void => {
    const name = args?.command;
    if (typeof name !== 'string' || !name || name === 'none') return;
    if (d.getCommand(name)) d.executeCommand(name);
  };
  try {
    d.getWorkbook().bind(events.ButtonClicked, buttonClicked);
    d._workbookHandlers.push([events.ButtonClicked, buttonClicked]);
  } catch {
    /* ignore */
  }
}
