/** Sheet-content pixel rectangle for a model x/y/width/height window (draw tool math). */
export function shapeRectFromDrag(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): { x: number; y: number; width: number; height: number } {
  return {
    x: Math.min(x0, x1),
    y: Math.min(y0, y1),
    width: Math.max(4, Math.abs(x1 - x0)),
    height: Math.max(4, Math.abs(y1 - y0)),
  };
}
