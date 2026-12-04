import { RED, GREEN, YELLOW, GRAY } from './glyph-palette.ts';
import { paintDiamond } from './glyph-light.ts';
import { paintFletchedArrow } from './glyph-fletched-arrow.ts';
import { paintTrialUnrimmedLight, paintTrialFlag } from './glyph-frame-light.ts';
import { paintTrialTriangle, paintTrialSymbolCircle } from './glyph-frame-symbol.ts';
import { paintTrialRatingBars, paintTrialQuarterBoxes } from './glyph-frame-rating.ts';
import { drawIconSet } from './glyph-icon-set.ts';

/** Legacy sets are painted by the existing size-based painters; these offsets map the 18x16 frame
 * onto their previous anchors, reproducing the old (gallery-verified) positions in 20px rows. */
const LEGACY_ICON_OFFSETS: Record<number, [number, number, number]> = {
  2: [-1, -2, 18], 3: [0, -1, 18], 4: [1, -2, 18], 6: [0, -1, 18], 7: [0, -1, 16],
  8: [-1, -2, 18], 9: [-1, -2, 18], 12: [-1, -2, 18], 14: [-1, -2, 18], 17: [2, -1, 18], 18: [-1, -2, 18],
};

/** Paints one icon-set glyph into the 18x16 frame whose top-left is (fx, fy) at zoom z.
 * The trial anchors the frame at cell + (1, 2) CSS pixels, independent of the row height
 * (measured in 20px and 26px rows, `m4-icon-sets-gallery` and `t56-cf-icon-sets`). */
export function drawIconGlyph(
  ctx: CanvasRenderingContext2D,
  iconSet: number,
  index: number,
  fx: number,
  fy: number,
  z: number,
): void {
  const count = iconSet <= 9 ? 3 : iconSet <= 14 ? 4 : 5;
  const position = Math.max(0, Math.min(count - 1, index));
  if (iconSet === 0 || iconSet === 1 || iconSet === 10 || iconSet === 11 || iconSet === 15 || iconSet === 16) {
    const angles = count === 3 ? [90, 0, -90] : count === 4 ? [90, 45, -45, -90] : [90, 45, 0, -45, -90];
    const colored = iconSet === 0 || iconSet === 10 || iconSet === 15;
    const palette = colored ? (position === 0 ? RED : position === count - 1 ? GREEN : YELLOW) : GRAY;
    paintFletchedArrow(ctx, fx, fy, z, angles[position], palette);
    return;
  }
  if (iconSet === 5) {
    paintTrialUnrimmedLight(ctx, fx, fy, z, position === 0 ? RED : position === 1 ? YELLOW : GREEN);
    return;
  }
  const trialPalette = position === 0 ? RED : position === count - 1 ? GREEN : YELLOW;
  if (iconSet === 4) {
    paintTrialFlag(ctx, fx, fy, z, trialPalette);
    return;
  }
  if (iconSet === 2) {
    paintTrialTriangle(ctx, fx, fy, z, position === 0 ? 'down' : position === 1 ? 'bar' : 'up', trialPalette);
    return;
  }
  if (iconSet === 7) {
    if (position === 0) paintDiamond(ctx, fx + 9 * z, fy + 8 * z, 17 * z, RED);
    else if (position === 1) paintTrialTriangle(ctx, fx, fy, z, 'upTall', YELLOW);
    else paintTrialUnrimmedLight(ctx, fx, fy, z, GREEN);
    return;
  }
  if (iconSet === 8) {
    paintTrialSymbolCircle(ctx, fx, fy, z, position === 0 ? 'cross' : position === 1 ? 'bang' : 'check', trialPalette);
    return;
  }
  if (iconSet === 13) {
    paintTrialRatingBars(ctx, fx, fy, z, position + 1);
    return;
  }
  if (iconSet === 19) {
    paintTrialQuarterBoxes(ctx, fx, fy, z, position);
    return;
  }
  const [dx, dy, size] = LEGACY_ICON_OFFSETS[iconSet] ?? [0, 0, 18];
  drawIconSet(ctx, iconSet, index, fx + dx * z, fy + dy * z, size * z);
}
