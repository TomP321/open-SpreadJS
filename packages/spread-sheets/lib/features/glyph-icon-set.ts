import { RED, YELLOW, GREEN, GRAY } from './glyph-palette.ts';
import { paintArrow } from './glyph-arrow.ts';
import { paintTriangle } from './glyph-triangle.ts';
import { paintStar } from './glyph-star.ts';
import { paintFlag } from './glyph-flag.ts';
import { paintCircle, paintRimmedLight, paintDiamond } from './glyph-light.ts';
import { paintSymbolCircle, paintSymbol } from './glyph-symbol.ts';
import { paintRatings, paintQuarters, paintBoxes } from './glyph-rating.ts';
import { paintLegacyArrowSet } from './glyph-legacy-arrow-set.ts';
import {
  iconSetCount,
  threeColorPalette,
  threeSymbol,
  threeTriangle,
  fourCirclePalette,
  fourLightPalette,
} from './glyph-icon-selection.ts';

/** Draws one conditional-formatting icon-set glyph in an 18 CSS-pixel box. */
export function drawIconSet(
  ctx: CanvasRenderingContext2D,
  iconSet: number,
  index: number,
  x: number,
  y: number,
  size: number,
): void {
  const count = iconSetCount(iconSet);
  const last = count - 1;
  const position = Math.max(0, Math.min(last, Math.round(index)));
  const cx = x + size / 2;
  const cy = y + size / 2;
  const half = size / 2;
  switch (iconSet) {
    case 0:
    case 10:
    case 15:
    case 1:
    case 11:
    case 16:
      paintLegacyArrowSet(ctx, iconSet, count, position, cx, cy, size);
      break;
    case 2:
      paintTriangle(
        ctx,
        cx,
        cy,
        size,
        threeTriangle(position),
        threeColorPalette(position),
      );
      break;
    case 3:
      paintStar(ctx, cx, cy, size, position);
      break;
    case 4:
      paintFlag(ctx, cx, cy, size, threeColorPalette(position));
      break;
    case 5:
      paintCircle(ctx, cx, cy, half * 0.9, threeColorPalette(position));
      break;
    case 6:
      paintRimmedLight(ctx, cx, cy, size, threeColorPalette(position));
      break;
    case 7:
      if (position === 0) paintDiamond(ctx, cx, cy, size, RED);
      else if (position === 1) paintTriangle(ctx, cx, cy, size, 'up', YELLOW);
      else paintCircle(ctx, cx, cy, half * 0.88, GREEN);
      break;
    case 8:
      paintSymbolCircle(
        ctx,
        cx,
        cy,
        size,
        threeSymbol(position),
        threeColorPalette(position),
      );
      break;
    case 9:
      paintSymbol(
        ctx,
        threeSymbol(position),
        cx,
        cy,
        size,
        threeColorPalette(position).fill,
        threeColorPalette(position).dark,
      );
      break;
    case 12:
      paintCircle(ctx, cx, cy, half * 0.84, fourCirclePalette(position));
      break;
    case 13:
      paintRatings(ctx, x, y, size, 4, position);
      break;
    case 14:
      paintCircle(ctx, cx, cy, half * 0.84, fourLightPalette(position));
      break;
    case 17:
      paintRatings(ctx, x, y, size, 5, position);
      break;
    case 18:
      paintQuarters(ctx, cx, cy, size, position, count);
      break;
    case 19:
      paintBoxes(ctx, x, y, size, position);
      break;
    default:
      paintArrow(ctx, cx, cy, size, 0, GRAY);
      break;
  }
}
