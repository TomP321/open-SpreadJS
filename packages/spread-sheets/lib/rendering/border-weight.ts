import { type LineBorder } from '../primitives.ts';

export function borderWeight(border?: LineBorder): number {
  return !border || !border.style ? 0 : border.style === 6 ? 40 : [5].includes(border.style) ? 30 : [2, 8, 10, 12, 13].includes(border.style) ? 20 : border.style === 7 ? 5 : 10;
}
export function strongerBorder(first?: LineBorder, second?: LineBorder): LineBorder | undefined {
  return borderWeight(second) > borderWeight(first) ? second : first;
}
