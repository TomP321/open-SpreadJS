/**
 * TASK 147 — geometry helpers the surface battery flagged: the status-bar zoom slider maps
 * 25%..400% on a LOG scale with 100% at the 125px track centre (`status.zoom.controls`,
 * `status.zoom.valueAfterPlus`), and a right-click on the EMPTY tab-strip area (not on a tab)
 * opens no context menu at all (`menus.tabStripEmpty`).
 */
import { describe, expect, it } from 'vitest';
import { zoomSliderX, ZOOM_MIN, ZOOM_MAX } from '../src/status-bar.js';
import { tabStripMenuTarget } from '../src/sheet-area.js';

describe('zoomSliderX (battery status.zoom)', () => {
  it('is logarithmic over 25%..400% with 100% at the track centre', () => {
    expect(ZOOM_MIN).toBe(0.25);
    expect(ZOOM_MAX).toBe(4);
    expect(zoomSliderX(0.25)).toBe(-2); // left end of the track (the 4px drag bar overhangs by 2)
    expect(zoomSliderX(1)).toBe(61); // the trial's middle line sits at x=61
    expect(zoomSliderX(4)).toBe(123); // right end
    // a quarter of the track is ~60%, not the old linear 47.5%:
    expect(zoomSliderX(0.6)).toBeLessThan(50);
    expect(Math.abs(zoomSliderX(0.6) - (Math.log(0.6 / 0.25) / Math.log(16) * 125 - 2))).toBeLessThan(0.5);
  });

  it('clamps out-of-range zoom levels to the track ends', () => {
    expect(zoomSliderX(0.1)).toBe(-2);
    expect(zoomSliderX(10)).toBe(123);
  });
});

describe('tabStripMenuTarget (battery menus.tabStripEmpty)', () => {
  const wb = (hit: unknown) => ({ hitTest: () => hit });
  it('returns the sheet index only when the hit lands on a sheet tab', () => {
    expect(tabStripMenuTarget(wb({ tabStripHitInfo: { sheetTab: { sheetIndex: 2 } } }), 10, 400)).toBe(2);
  });
  it('returns null for the empty strip area, the nav buttons and the scrollbar', () => {
    expect(tabStripMenuTarget(wb({ tabStripHitInfo: {} }), 300, 400)).toBeNull();
    expect(tabStripMenuTarget(wb({}), 5, 400)).toBeNull();
    expect(tabStripMenuTarget(wb({ tabStripHitInfo: { sheetTab: { sheetIndex: -1 } } }), 260, 400)).toBeNull();
    expect(tabStripMenuTarget({}, 300, 400)).toBeNull();
  });
});
