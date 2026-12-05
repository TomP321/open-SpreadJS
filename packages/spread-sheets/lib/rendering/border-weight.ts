import { type LineBorder } from '../primitives.ts';

export function borderWeight(border?: LineBorder): number {
  if (!border || !border.style) return 0;
  if (border.style === 6) return 40;
  if ([5].includes(border.style)) return 30;
  if ([2, 8, 10, 12, 13].includes(border.style)) return 20;
  return border.style === 7 ? 5 : 10;
}
export function strongerBorder(
  first?: LineBorder,
  second?: LineBorder,
): LineBorder | undefined {
  return borderWeight(second) > borderWeight(first) ? second : first;
}
