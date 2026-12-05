export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** Action-button tiles the trial draws as a plate + inner glyph (measured per-glyph box
 *  from the trial's 20px tiles, TASK 63 item 11). */
export const PLATE_GLYPH_BOX: Record<string, [number, number, number, number]> =
  {
    actionButtonHome: [2.4, 2.8, 15.2, 14.4],
    actionButtonHelp: [2.5, 2.5, 15, 15],
    actionButtonInformation: [3.6, 3.6, 12.8, 12.8],
    actionButtonBackorPrevious: [5.5, 5.5, 8, 9],
    actionButtonForwardorNext: [6.5, 5.5, 8, 9],
    actionButtonBeginning: [3, 5, 11, 9.5],
    actionButtonEnd: [6, 5, 11, 9.5],
    actionButtonReturn: [3.5, 4, 13, 12],
    actionButtonDocument: [3, 2.5, 12.5, 14.5],
    actionButtonSound: [1.5, 4.5, 16, 11],
    actionButtonMovie: [2, 5, 15, 9.5],
  };
/** Where the trial's glyph is a solid fill vs a line drawing. */
export const PLATE_GLYPH_SOLID = new Set([
  'actionButtonHome',
  'actionButtonInformation',
  'actionButtonBackorPrevious',
  'actionButtonForwardorNext',
  'actionButtonBeginning',
  'actionButtonEnd',
  'actionButtonReturn',
  'actionButtonSound',
  'actionButtonMovie',
]);
