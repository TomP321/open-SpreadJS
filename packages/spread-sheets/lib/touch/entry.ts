import type { TouchToolStripItem } from './item.ts';
import { TouchToolStripSeparator } from './separator.ts';

export type TouchToolStripEntry = TouchToolStripItem | TouchToolStripSeparator;

export function isSeparator(
  item: TouchToolStripEntry,
): item is TouchToolStripSeparator {
  return item instanceof TouchToolStripSeparator;
}
