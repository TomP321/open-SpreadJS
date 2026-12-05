import type { Palette } from './glyph-palette.ts';

/** Trial `threeTrafficLightsUnrimmed` (probe `.probe/t61` masks on `t56-cf-icon-sets`/`m4-icon-sets-gallery`
 * captures): the disc nearly fills the 18x16 frame — ellipse centered at frame-local (8.5, 7.5)
 * with rx 8.4 ry 7.6; core `#d86344`, a single dark-red AA pixel ring, no hard border. */
export function paintTrialUnrimmedLight(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  z: number,
  palette: Palette,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(fx + 8.5 * z, fy + 7.5 * z, 8.4 * z, 7.6 * z, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = 2 * z;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/** Trial `threeFlags` (probe mask of the first frame): a 2px solid `#808080` pole at frame-local
 * (5.2, 0) and a right-pointing pennant triangle (7,1) -> (16.8,4.5) -> (7,9) in flat palette.fill
 * with a 1px dark rim. */
export function paintTrialFlag(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  z: number,
  palette: Palette,
): void {
  ctx.save();
  ctx.fillStyle = '#808080';
  ctx.fillRect(fx + 5.2 * z, fy, 1.8 * z, 15 * z);
  ctx.beginPath();
  ctx.moveTo(fx + 7 * z, fy + 1 * z);
  ctx.lineTo(fx + 16.8 * z, fy + 4.5 * z);
  ctx.lineTo(fx + 7 * z, fy + 9 * z);
  ctx.closePath();
  ctx.fillStyle = palette.fill;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = 2 * z;
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}
