import { BLUE } from './glyph-palette.ts';

/** Trial `fourRatings` (probe `t56-cf-icon-sets` col 5 raw dumps): a staircase of four 4-column bars
 * at frame columns 4,7,10,13 with tops at rows 9,6,3,0 on a shared baseline row 15. Each bar has a
 * 1px `#727272` left/right/top stroke and a 2px core; icon k fills k+1 bars from the left
 * (`#4d82b8` filled, `#b3b3b3` unfilled). */
export function paintTrialRatingBars(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  z: number,
  filled: number,
): void {
  for (let i = 0; i < 4; i++) {
    const x0 = fx + (4 + 3 * i) * z,
      top = fy + (9 - 3 * i) * z;
    ctx.fillStyle = i < filled ? BLUE : '#b3b3b3';
    ctx.fillRect(x0 + z, top + z, 2 * z, (5 + 3 * i) * z);
    ctx.fillStyle = '#727272';
    ctx.fillRect(x0, top, z, (7 + 3 * i) * z);
    ctx.fillRect(x0 + 3 * z, top, z, (7 + 3 * i) * z);
    ctx.fillRect(x0, top, 4 * z, z);
  }
  ctx.fillRect(fx + 4 * z, fy + 15 * z, 13 * z, z);
}

/** Trial `fiveBoxes` (probe `t56-cf-icon-sets` col 7 raw dumps): a 15x15 grid (frame columns 1..15,
 * rows 0..14) with `#727272` borders and a mid cross at column 8/row 7; four 6x6 quadrants are
 * `#b3b3b3` when empty and `#4d82b8` when filled, in the order bottom-left, bottom-right, top-left,
 * top-right; icon k fills k quadrants. */
export function paintTrialQuarterBoxes(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  z: number,
  filled: number,
): void {
  const quads: readonly [number, number][] = [
    [2, 8],
    [9, 8],
    [2, 1],
    [9, 1],
  ];
  quads.forEach(([x, y], i) => {
    ctx.fillStyle = i < filled ? BLUE : '#b3b3b3';
    ctx.fillRect(fx + x * z, fy + y * z, 6 * z, 6 * z);
  });
  ctx.fillStyle = '#727272';
  ctx.fillRect(fx + z, fy, 15 * z, z);
  ctx.fillRect(fx + z, fy + 7 * z, 15 * z, z);
  ctx.fillRect(fx + z, fy + 14 * z, 15 * z, z);
  ctx.fillRect(fx + z, fy, z, 15 * z);
  ctx.fillRect(fx + 8 * z, fy, z, 15 * z);
  ctx.fillRect(fx + 15 * z, fy, z, 15 * z);
}
