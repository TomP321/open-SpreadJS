import type { Palette } from './glyph-palette.ts';
import { RED, YELLOW, GREEN, GRAY } from './glyph-palette.ts';
import { paintArrow } from './glyph-arrow.ts';
import { threeColorPalette, endpointPalette } from './glyph-icon-selection.ts';

export function paintLegacyArrowSet(
  ctx: CanvasRenderingContext2D,
  iconSet: number,
  count: number,
  position: number,
  cx: number,
  cy: number,
  size: number,
): void {
  const direction = (): 'down' | 'downRight' | 'right' | 'upRight' | 'up' => {
    if (position === 0) return 'down';
    if (count === 3) return position === 1 ? 'right' : 'up';
    if (position === 1) return 'downRight';
    if (count === 4) return position === 2 ? 'upRight' : 'up';
    if (position === 2) return 'right';
    return position === 3 ? 'upRight' : 'up';
  };
  const rotations: Record<string, number> = {
    up: 0,
    upRight: Math.PI / 4,
    right: Math.PI / 2,
    downRight: (Math.PI * 3) / 4,
    down: Math.PI,
  };
  const coloredArrow = (): Palette => {
    if (iconSet === 0) return threeColorPalette(position);
    if (iconSet === 10) {
      if (position <= 1) return position === 0 ? RED : YELLOW;
      return position === 2 ? YELLOW : GREEN;
    }
    return endpointPalette(position, 4);
  };
  switch (iconSet) {
    case 0:
    case 10:
    case 15:
      paintArrow(ctx, cx, cy, size, rotations[direction()]!, coloredArrow());
      break;
    case 1:
    case 11:
    case 16:
      paintArrow(ctx, cx, cy, size, rotations[direction()]!, GRAY);
      break;
  }
}
