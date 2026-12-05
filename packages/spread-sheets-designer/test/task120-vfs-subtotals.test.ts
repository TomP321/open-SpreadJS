/**
 * TASK 120 (RC4 sweep, paired failure pivot-designer.spec item 4): the trial's Value Field
 * Settings "Summarize Values By" list carries ALL 11 subtotal entries in the DOM (the dialog
 * box scrolls; the paired gate measures 'Count Numbers'/'StdDevp'/'Varp' leaf positions).
 * TASK 116's `slice(0, 6)` matched only the rows visible at the default scroll position and
 * dropped the rest — pinned here so the full list never gets truncated again.
 */
import { describe, expect, it } from 'vitest';
import { SUBTOTAL_ITEMS } from '../lib/pivot-designer.ts';

describe('TASK 120: Value Field Settings subtotal list keeps every trial entry', () => {
  it("has the trial's 11 items, in the trial's order", () => {
    expect(SUBTOTAL_ITEMS.map((item) => item.text)).toEqual([
      'Sum',
      'Count',
      'Average',
      'Max',
      'Min',
      'Product',
      'Count Numbers',
      'StdDev',
      'StdDevp',
      'Var',
      'Varp',
    ]);
  });

  it('the scroll-below-the-fold entries are present (measured by the paired gate)', () => {
    for (const text of ['Count Numbers', 'StdDev', 'StdDevp', 'Var', 'Varp']) {
      expect(
        SUBTOTAL_ITEMS.some((item) => item.text === text),
        text,
      ).toBe(true);
    }
    // labelKey slots (resources dialogs.*) back the localized captions the trial shows.
    for (const item of SUBTOTAL_ITEMS)
      expect(typeof item.labelKey, item.text).toBe('string');
  });
});
