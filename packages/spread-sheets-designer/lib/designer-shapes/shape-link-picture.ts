import type { DesignerApi as Designer } from '../designer-api.ts';
import { selectedShapes as insertSelectedShapes } from '../commands/insert.ts';

export function showShapeLinkDialog(d: Designer): void {
  const shape = insertSelectedShapes(d)[0];
  if (!shape) return;
  // The shape view leaves hyperlink() opaque; its getter returns the link record or null.
  const current = shape.hyperlink() as {
    url?: string;
    tooltip?: string;
  } | null;
  d.showDialog(
    'shapeHyperlinkDialogTemplate',
    { url: current?.url ?? '', tooltip: current?.tooltip ?? '' },
    (data) =>
      d.runUndoable('applyShapeHyperlink', {
        data: { url: String(data.url ?? '') },
      }),
    (error) => {
      void error;
    },
  );
}

/** Exports the selected shape as a PNG download ("Save as Picture"). */
export function saveShapeAsPicture(d: Designer): void {
  const shape = insertSelectedShapes(d)[0];
  if (!shape) return;
  const host = shape.getHost()[0];
  const canvas = host?.querySelector('canvas');
  if (!canvas) return;
  const anchor = document.createElement('a');
  anchor.href = canvas.toDataURL('image/png');
  anchor.download = `${String(shape.name())}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
