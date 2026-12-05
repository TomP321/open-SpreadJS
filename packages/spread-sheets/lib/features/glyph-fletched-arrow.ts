import type { Palette } from './glyph-palette.ts';

/** TASK 56 (probe `.probe/t56/icon-gallery-trial.txt` + `t56-cf-icon-sets` captures): the trial draws
 * every icon-set arrow with ONE fletched arrow glyph in a 18x16 frame, rotated per direction:
 * threeArrows = [down, right, up], fourArrows = [down, down-right, up-right, up],
 * fiveArrows = [down, down-right, right, up-right, up]. Coordinates are frame-local CSS pixels
 * (zoom 1), measured from the trial ink runs (shaft 13x5, head tip at the frame right edge,
 * 45° feather bands 5px wide merging into the shaft edges). */
const FLETCHED_ARROW: readonly [number, number][] = [
  [1, 5],
  [8, 5],
  [5, 1],
  [10, 1],
  [13, 5],
  [16, 7.5],
  [13, 10],
  [10, 14],
  [5, 14],
  [8, 10],
  [1, 10],
];

export function paintFletchedArrow(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  z: number,
  angle: number,
  palette: Palette,
): void {
  ctx.save();
  ctx.translate(fx + 8 * z, fy + 7 * z);
  ctx.rotate((angle * Math.PI) / 180);
  ctx.beginPath();
  FLETCHED_ARROW.forEach(([x, y], i) => {
    const px = (x - 8) * z,
      py = (y - 7) * z;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = palette.fill;
  ctx.fill();
  // The trial outlines the glyph with a solid 1px stroke exactly INSIDE the ink boundary.
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = 2 * z;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}
