import type { DesignerApi as Designer } from '../designer-api.ts';

/** Arms the drag-on-sheet placement tool for shapes/text boxes/form controls. */
export function armDrawTool(
  d: Designer,
  tool: NonNullable<Designer['drawTool']>,
): void {
  d.drawTool = tool;
  d.openMenu = null;
  d.invalidate();
}
/** Completes a draw-tool drag with the sheet-pixel rectangle the user drew. */
export function finishDrawTool(
  d: Designer,
  box: { x: number; y: number; width: number; height: number },
): void {
  const tool = d.drawTool;
  d.drawTool = null;
  if (!tool) return;
  if (tool.kind === 'shape' && tool.galleryId)
    d.runUndoable('addShape', { galleryId: tool.galleryId, box });
  else if (tool.kind === 'textBox') d.runUndoable('addTextBox', { box });
  else if (tool.kind === 'formControl')
    d.runUndoable('addFormControl', {
      controlId: tool.controlId ?? 'button',
      box,
    });
  d.invalidate();
}
