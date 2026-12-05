export const MARGIN_CANVAS_W = 260;
export const MARGIN_CANVAS_H = 255;
export const MARGIN_CARD_H = 85;

/** The trial's card law: rule offsets inside the page frame, centi-inch -> CSS px. */
export function marginCardGeometry(values: {
  top: number;
  bottom: number;
  left: number;
  right: number;
  header?: number;
  footer?: number;
}): {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
} {
  const x0 = 19,
    x1 = 56,
    y0 = 13,
    y1 = 68;
  const px = (centiInch: number): number =>
    Math.round((centiInch / 100) * 11.43);
  return {
    x0,
    x1,
    y0,
    y1,
    left: x0 + px(values.left),
    right: x1 - px(values.right),
    top: y0 + px(values.top),
    bottom: y1 - px(values.bottom),
  };
}
