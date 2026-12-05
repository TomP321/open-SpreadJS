import type { Style } from '../primitives.ts';

/** Reference line box: Chromium rounds hhea ascent (1854), descent (434) and line gap (67) per 2048 em. */
export function lineBoxHeight(px: number): number {
  const scale = px / 2048;
  return (
    Math.round(1854 * scale) + Math.round(434 * scale) + Math.round(67 * scale)
  );
}
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}
export function fontPixels(style: Style): number {
  const value = String(style.fontSize ?? style.font ?? '14.6667px').match(
    /(\d+(?:\.\d+)?)\s*(pt|px)?/,
  );
  const size = value ? Number(value[1]) : 14.6667;
  return value?.[2] === 'pt' ? (size * 4) / 3 : size;
}
export function fontFamily(style: Style): string {
  if (typeof style.fontFamily === 'string' && style.fontFamily)
    return style.fontFamily;
  const match = String(style.font ?? '').match(/\s\S+$/);
  return match?.[0].trim() ?? 'Calibri';
}
export function alignOf(align: unknown, value: unknown, text: string): string {
  const names = ['left', 'center', 'right', 'left', 'center', 'right', 'left'];
  if (
    typeof align === 'number' &&
    align >= 0 &&
    align < names.length &&
    align !== 3
  )
    return names[align];
  if (text === '') return 'left';
  if (typeof value === 'boolean') return 'center';
  if (typeof value === 'number' || value instanceof Date) return 'right';
  return 'left';
}
export function verticalOf(align: unknown): string {
  if (align === 2) return 'bottom';
  if (align === 1) return 'middle';
  return 'top';
}
