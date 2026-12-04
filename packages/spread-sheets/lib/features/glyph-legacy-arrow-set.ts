import type { Palette } from './glyph-palette.ts';
import { RED, YELLOW, GREEN, GRAY } from './glyph-palette.ts';
import { paintArrow } from './glyph-arrow.ts';

export function paintLegacyArrowSet(ctx: CanvasRenderingContext2D, iconSet: number, count: number, position: number, cx: number, cy: number, size: number): void {
  const direction = (): 'down' | 'downRight' | 'right' | 'upRight' | 'up' => {
    if (count === 3) return position === 0 ? 'down' : position === 1 ? 'right' : 'up';
    if (count === 4) return position === 0 ? 'down' : position === 1 ? 'downRight' : position === 2 ? 'upRight' : 'up';
    return position === 0 ? 'down' : position === 1 ? 'downRight' : position === 2 ? 'right' : position === 3 ? 'upRight' : 'up';
  };
  const rotations: Record<string, number> = {
    up: 0,
    upRight: Math.PI / 4,
    right: Math.PI / 2,
    downRight: (Math.PI * 3) / 4,
    down: Math.PI,
  };
  const coloredArrow = (): Palette => {
    if (iconSet === 0) return position === 0 ? RED : position === 1 ? YELLOW : GREEN;
    if (iconSet === 10) return position <= 1 ? (position === 0 ? RED : YELLOW) : position === 2 ? YELLOW : GREEN;
    return position === 0 ? RED : position === 4 ? GREEN : YELLOW;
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
