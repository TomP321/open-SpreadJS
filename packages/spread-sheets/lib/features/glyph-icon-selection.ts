import type { Palette } from './glyph-palette.ts';
import { RED, YELLOW, GREEN } from './glyph-palette.ts';

export function iconSetCount(iconSet: number): number {
  if (iconSet <= 9) return 3;
  if (iconSet <= 14) return 4;
  return 5;
}

export function threeColorPalette(position: number): Palette {
  if (position === 0) return RED;
  if (position === 1) return YELLOW;
  return GREEN;
}

export function endpointPalette(position: number, last: number): Palette {
  if (position === 0) return RED;
  if (position === last) return GREEN;
  return YELLOW;
}

export function threeSymbol(position: number): 'cross' | 'bang' | 'check' {
  if (position === 0) return 'cross';
  if (position === 1) return 'bang';
  return 'check';
}

export function threeTriangle(position: number): 'down' | 'flat' | 'up' {
  if (position === 0) return 'down';
  if (position === 1) return 'flat';
  return 'up';
}

export function frameTriangle(position: number): 'down' | 'bar' | 'up' {
  if (position === 0) return 'down';
  if (position === 1) return 'bar';
  return 'up';
}

export function fourCirclePalette(position: number): Palette {
  switch (position) {
    case 0:
      return { fill: '#404040', light: '#6a6a6a', dark: '#262626' };
    case 1:
      return { fill: '#a6a6a6', light: '#c7c7c7', dark: '#7f7f7f' };
    case 2:
      return { fill: '#edb9ab', light: '#f7d7ce', dark: '#b98274' };
    default:
      return RED;
  }
}

export function fourLightPalette(position: number): Palette {
  switch (position) {
    case 0:
      return { fill: '#404040', light: '#6a6a6a', dark: '#262626' };
    case 1:
      return RED;
    case 2:
      return YELLOW;
    default:
      return GREEN;
  }
}

export function frameArrowAngles(count: number): number[] {
  if (count === 3) return [90, 0, -90];
  if (count === 4) return [90, 45, -45, -90];
  return [90, 45, 0, -45, -90];
}
