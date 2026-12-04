import { resolveColor } from '../table-style.ts';

/** Resolve a slicer style colour token ("Accent 1 60") against the palettes. */
export function resolveSlicerColor(value: unknown): string {
  if (typeof value !== 'string') return '';
  const resolved = resolveColor(value);
  return typeof resolved === 'string' ? resolved : value;
}
