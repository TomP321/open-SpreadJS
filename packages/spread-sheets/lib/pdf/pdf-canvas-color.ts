import { parseColor, type RGBA } from '../colors.ts';
import {
  PdfLinearGradient,
  PdfPattern,
  type PdfPaintStyle,
} from './pdf-resources.ts';
import type { PdfCanvasCore } from './pdf-canvas-core.ts';

/** Colour of a gradient where a single colour is needed: the middle of the ramp. */
export function midColor(
  stops: { offset: number; rgb: number[]; alpha: number }[],
): RGBA {
  if (!stops.length) return [0, 0, 0, 1];
  const at = (index: number) =>
    stops[Math.max(0, Math.min(stops.length - 1, index))]!;
  if (stops.length === 1) {
    const only = at(0);
    return [
      only.rgb[0] * 255,
      only.rgb[1] * 255,
      only.rgb[2] * 255,
      only.alpha,
    ];
  }
  const left = at(Math.floor((stops.length - 1) / 2));
  const right = at(Math.ceil((stops.length - 1) / 2));
  return [
    ((left.rgb[0] + right.rgb[0]) / 2) * 255,
    ((left.rgb[1] + right.rgb[1]) / 2) * 255,
    ((left.rgb[2] + right.rgb[2]) / 2) * 255,
    (left.alpha + right.alpha) / 2,
  ];
}

export function capOf(value: string): number {
  if (value === 'round') return 1;
  return value === 'square' ? 2 : 0;
}
export function joinOf(value: string): number {
  if (value === 'round') return 1;
  return value === 'bevel' ? 2 : 0;
}

export function normalizeStyle(
  value: PdfPaintStyle,
  ctx: PdfCanvasCore,
  key: string,
): PdfPaintStyle {
  if (value instanceof PdfLinearGradient || value instanceof PdfPattern)
    return value;
  const text = String(value ?? '');
  if (text && !parseColor(text)) {
    ctx.count(`${key}:invalid`);
    return text;
  }
  return text || '#000000';
}
