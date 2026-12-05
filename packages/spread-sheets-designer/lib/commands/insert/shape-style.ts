import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { shapesOf } from '../../core-internals.ts';
import { selectedShapes } from './shape-model.ts';

export function applyShapeStyle(
  d: Designer,
  name: string,
  _args: Record<string, unknown>,
  sheet: Worksheet,
  data: Record<string, unknown>,
): boolean {
  switch (name) {
    case 'applyShapeStyle': {
      const shapes = shapesOf(sheet);
      const shape = shapes.get(String(data.name ?? '')) ?? selectedShapes(d)[0];
      if (!shape) return true;
      // TASK 81: a group handle (and the trial's picture/camera classes) answers no fill/line/text
      // accessor — style edits apply only where the accessor exists.
      if (data.fill !== undefined && typeof shape.fill === 'function')
        shape.fill(data.fill);
      if (data.line !== undefined && typeof shape.line === 'function')
        shape.line(data.line);
      if (data.position !== undefined) {
        // The style dialog supplies a position record in its open draft.
        const position = data.position as Record<string, unknown>;
        if (position.x !== undefined) shape.x(Math.max(0, Number(position.x)));
        if (position.y !== undefined) shape.y(Math.max(0, Number(position.y)));
        if (position.width !== undefined)
          shape.width(Math.max(1, Number(position.width)));
        if (position.height !== undefined)
          shape.height(Math.max(1, Number(position.height)));
      }
      if (data.rotation !== undefined && typeof shape.rotation === 'function')
        shape.rotation(Number(data.rotation));
      if (data.text !== undefined && typeof shape.text === 'function')
        shape.text(String(data.text));
      return true;
    }
    default:
      return false;
  }
}
