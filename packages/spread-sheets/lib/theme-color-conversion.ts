import { parseColor } from './colors.ts';
import type { ColorRGBA } from './theme-types.ts';

export function parseHex(input: string): ColorRGBA {
  const text = String(input ?? '').trim();
  // TASK 105 (trial probe): scheme setters accept any CSS colour — `accent1('red')`
  // stores `{a:255,r:255,g:0,b:0}`. Keywords, `rgb()`/`hsl()` and hex all parse.
  const parsed = parseColor(text, {});
  if (parsed)
    return {
      a: Math.round(parsed[3] * 255),
      r: parsed[0],
      g: parsed[1],
      b: parsed[2],
    };
  const hex = text.replace('#', '');
  const short =
    hex.length === 3 || hex.length === 4
      ? [...hex.slice(0, 3)].map((c) => c + c).join('')
      : hex.slice(0, 6);
  const value = Number.parseInt(short || '0', 16);
  if (!Number.isFinite(value)) return { a: 255, r: 0, g: 0, b: 0 };
  return {
    a: 255,
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

/** `#RRGGBB` (upper case) for a channel record. */
export function rgbToHex(color: ColorRGBA): string {
  const clamp = (v: number): string =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  return `#${clamp(color.r)}${clamp(color.g)}${clamp(color.b)}`.toUpperCase();
}

export function toColor(value: string | ColorRGBA): ColorRGBA {
  if (typeof value === 'string') return parseHex(value);
  return {
    a: Number(value.a ?? 255),
    r: Number(value.r ?? 0),
    g: Number(value.g ?? 0),
    b: Number(value.b ?? 0),
  };
}

/**
 * Excel tint semantics: a positive percentage blends towards white, a negative
 * one towards black. Used for display names such as `'Accent 1 80'`.
 */
export function tintColor(color: ColorRGBA, percent: number): ColorRGBA {
  const tint = Math.max(-1, Math.min(1, Number(percent) / 100 || 0));
  const target = tint < 0 ? 0 : 255;
  const factor = Math.abs(tint);
  return {
    a: color.a,
    r: Math.round(color.r + (target - color.r) * factor),
    g: Math.round(color.g + (target - color.g) * factor),
    b: Math.round(color.b + (target - color.b) * factor),
  };
}
