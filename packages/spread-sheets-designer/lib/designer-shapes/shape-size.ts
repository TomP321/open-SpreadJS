import type { DesignerApi as Designer } from '../designer-api.ts';
import type { DesignerShape } from '../core-internals.ts';

/** "Size and Position" dialog for the active shape (ribbon Size dropdown). */
export function showShapeSizeDialog(
  d: Designer,
  shape: DesignerShape | undefined,
): void {
  if (!shape) return;
  const data = {
    left: Math.round(Number(shape.x())),
    top: Math.round(Number(shape.y())),
    width: Math.round(Number(shape.width())),
    height: Math.round(Number(shape.height())),
  };
  d.showDialog(
    'shapeSizeDialogTemplate',
    data,
    (submitted) => {
      const num = (key: string, fallback: number): number => {
        const v = Number(submitted[key]);
        return Number.isFinite(v) && v >= 0 ? v : fallback;
      };
      shape.x(num('left', data.left));
      shape.y(num('top', data.top));
      shape.width(Math.max(1, num('width', data.width)));
      shape.height(Math.max(1, num('height', data.height)));
      d.invalidate();
    },
    (error) => {
      void error;
    },
  );
}
