/**
 * TASK 147 — geometry helpers the surface battery flagged: the status-bar zoom slider maps
 * 25%..400% on a LOG scale with 100% at the 125px track centre (`status.zoom.controls`,
 * `status.zoom.valueAfterPlus`), and a right-click on the EMPTY tab-strip area (not on a tab)
 * opens no context menu at all (`menus.tabStripEmpty`).
 */
import { describe, expect, it } from 'vitest';
import { zoomSliderX, ZOOM_MIN, ZOOM_MAX } from '../lib/status-bar.tsx';
import { tabStripMenuTarget } from '../lib/sheet-area.tsx';

describe('zoomSliderX (battery status.zoom)', () => {
  it('sits on the measured knob positions with 100% at the track centre', () => {
    expect(ZOOM_MIN).toBe(0.25);
    expect(ZOOM_MAX).toBe(4);
    // TASK 158 (`.probe/t158/v16.json`, trial knob rect over the 125px track): 25 % → left −1,
    // 100 % → left 59 (centre 61 — the trial's middle line), 400 % → left 119.
    expect(zoomSliderX(0.25)).toBe(-1); // left end (the 4px drag bar overhangs by 1)
    expect(zoomSliderX(1)).toBe(59); // the trial's middle line sits at centre x=61
    expect(zoomSliderX(4)).toBe(119); // right end
    // TASK 147: a quarter of the track is ~60%, not linear 47.5% — the knob keeps the same
    // two-segment shape (3 grid steps per px below 100 %, 12 per px above).
    expect(zoomSliderX(0.6)).toBeLessThan(50);
    // TASK 160 re-probe (`.probe/t160/knob-official.json`): the trial renders the knob at the
    // SUB-PIXEL grid position (25.938 px at 0.6) — no integer rounding (expecting 26 was the
    // ±2 px "not 1:1 near the track ends" residual recorded by TASK 158).
    expect(zoomSliderX(0.6)).toBeCloseTo(25.938, 1);
    expect(zoomSliderX(2)).toBeCloseTo(79.672, 1);
    // `.probe/t158/v16.json` measured knob lefts (trial rounds them with its own sub-pixel lag):
    expect(zoomSliderX(0.41935483870967744)).toBeCloseTo(11.063, 0);
    expect(zoomSliderX(1.5806451612903225)).toBeCloseTo(71, 0);
    expect(zoomSliderX(2.7903225806451615)).toBeCloseTo(96, 0);
  });

  it('clamps out-of-range zoom levels to the track ends', () => {
    expect(zoomSliderX(0.1)).toBe(-1);
    expect(zoomSliderX(10)).toBe(119);
  });
});

describe('tabStripMenuTarget (battery menus.tabStripEmpty)', () => {
  const wb = (hit: unknown) => ({ hitTest: () => hit });
  it('returns the sheet index only when the hit lands on a sheet tab', () => {
    expect(
      tabStripMenuTarget(
        wb({ tabStripHitInfo: { sheetTab: { sheetIndex: 2 } } }),
        10,
        400,
      ),
    ).toBe(2);
  });
  it('returns null for the empty strip area, the nav buttons and the scrollbar', () => {
    expect(
      tabStripMenuTarget(wb({ tabStripHitInfo: {} }), 300, 400),
    ).toBeNull();
    expect(tabStripMenuTarget(wb({}), 5, 400)).toBeNull();
    expect(
      tabStripMenuTarget(
        wb({ tabStripHitInfo: { sheetTab: { sheetIndex: -1 } } }),
        260,
        400,
      ),
    ).toBeNull();
    expect(tabStripMenuTarget({}, 300, 400)).toBeNull();
  });
});
