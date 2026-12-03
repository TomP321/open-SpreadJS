/*
 * TASK 113 regression: the Format Table gallery must use the trial's viewport clamp, not
 * the fixed 512 px cap TASK 111 introduced. Measured black-box on the trial at 1440x800 the
 * gallery is its natural 614 px (client == scroll height, no scrollbar); at 1440x720 it is
 * clamped to 576 px (= 720 - 118 top - 26 margin) and scrolls internally. The gallery gates
 * (apps/designer-compare/test/galleries.spec.ts) run at 800 px height.
 */
import { describe, expect, it } from 'vitest';
import { galleryMaxHeightFor } from '../lib/ribbon/menus.tsx';

describe('galleryMaxHeightFor (Format Table gallery, trial clamp)', () => {
  it('leaves the gallery its full height when the host has room (800 px host, top 118)', () => {
    // Clamp value 656 > natural content 614 px → no scrollbar appears (trial parity).
    expect(galleryMaxHeightFor(800, 118)).toBe(656);
  });

  it('clamps to host height - top - 26 at a short host (720 px host: trial shows 576)', () => {
    expect(galleryMaxHeightFor(720, 118)).toBe(576);
  });

  it('never clamps below the 200 px floor on a very short host', () => {
    expect(galleryMaxHeightFor(240, 118)).toBe(200);
  });
});
