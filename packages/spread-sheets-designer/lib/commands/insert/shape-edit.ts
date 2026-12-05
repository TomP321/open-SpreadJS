import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { shapesOf } from '../../core-internals.ts';
import { toA1, selectionRange } from './range.ts';
import { addCamera, selectedShapes, deleteShapes } from './shape-model.ts';

export function applyShapeEdit(
  d: Designer,
  name: string,
  _args: Record<string, unknown>,
  sheet: Worksheet,
  data: Record<string, unknown>,
): boolean {
  switch (name) {
    case 'deleteShapes':
      deleteShapes(d);
      return true;
    case 'applyShapeHyperlink': {
      for (const shape of selectedShapes(d))
        shape.hyperlink(
          data.url
            ? { url: String(data.url), tooltip: String(data.tooltip ?? '') }
            : null,
        );
      return true;
    }
    case 'applyShapeText': {
      const shapes = shapesOf(sheet);
      const shape = d._editingShapeName
        ? shapes.get(d._editingShapeName)
        : selectedShapes(d)[0];
      if (shape && typeof shape.text === 'function')
        shape.text(String(data.text ?? '')); // TASK 81: picture/camera/group carry no text accessor
      d._editingShapeName = null;
      return true;
    }
    case 'applyCamera':
      addCamera(d, String(data.reference ?? toA1(selectionRange(d), true)));
      return true;
    default:
      return false;
  }
}
