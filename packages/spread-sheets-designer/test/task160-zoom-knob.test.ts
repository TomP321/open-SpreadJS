/*
 * TASK 160 — the "trial status-bar slider knob near the track ends is not 1:1" residual recorded
 * by TASK 158 (`.probe/t158/v16` ±2 px), closed. Re-measured 2026-12-02 on the trial side of
 * apps/designer-compare (`?side=official&embed=1&platform=win`, settled samples, both approach
 * directions identical — `.probe/t160/knob-official.json`): the knob is NOT integer-rounded; it
 * sits at the sub-pixel `k/248` grid position of the zoom value QUANTIZED to a 0.01 grid, and the
 * law carries two end plateaus whose steps the old formula missed:
 *   zoom ≤ 0.27:            left = (k−65)/3            (25 % → −1.000, 0.26 → −0.172, 0.27 → 0.656)
 *   0.27 < zoom ≤ 1:        left = (k−65)/3 − 2        (0.28 → −0.516, 0.6 → 25.938)
 *   1 < zoom ≤ 3.7:         left = (k−248)/12 + 59     (2 → 79.672, 3.7 → 114.813)
 *   zoom ≥ 3.71:            left = (k−248)/12 + 57     (3.71 → 113.016 … 4 → 119.000)
 * The trial's own render lags these values by ≤ 0.014 px. A grid value like 0.354838709677 (the
 * slider click mapping's output) renders at 0.35's position — the 0.01 quantization measured.
 */
import { describe, expect, it } from 'vitest';
import { zoomSliderX } from '../lib/status-bar.tsx';

// [zoom, measured trial knob left over the 125 px track]
const measured: [number, number][] = [
  [0.25, -1],
  [0.26, -0.172],
  [0.265, 0.656],
  [0.27, 0.656],
  [0.272, 0.656],
  [0.275, -0.516],
  [0.28, -0.516],
  [0.29, 0.313],
  [0.3, 1.141],
  [0.35, 5.281],
  [0.354838709677, 5.281],
  [0.4, 9.406],
  [0.41935483871, 11.063],
  [0.45, 13.547],
  [0.5, 17.672],
  [0.55, 21.813],
  [0.6, 25.938],
  [0.7, 34.203],
  [0.75, 38.344],
  [0.8, 42.469],
  [0.9, 50.734],
  [0.95, 54.875],
  [1, 59],
  [1.05, 60.047],
  [1.1, 61.078],
  [1.14112903226, 61.906],
  [1.2, 63.141],
  [1.3, 65.203],
  [1.5, 69.344],
  [1.58064516129, 71],
  [1.75, 74.5],
  [2, 79.672],
  [2.25, 84.844],
  [2.5, 90],
  [2.75, 95.172],
  [2.79032258065, 96],
  [3, 100.344],
  [3.25, 105.5],
  [3.4, 108.609],
  [3.5, 110.672],
  [3.6, 112.734],
  [3.7, 114.813],
  [3.71, 113.016],
  [3.72, 113.219],
  [3.73, 113.422],
  [3.74, 113.641],
  [3.75, 113.844],
  [3.78, 114.469],
  [3.8, 114.875],
  [3.85, 115.906],
  [3.9, 116.938],
  [3.90322580645, 116.938],
  [3.95, 117.969],
  [3.99, 118.797],
  [4, 119],
];

describe('TASK 160: the zoom-slider knob reproduces the trial sub-pixel law at every measured point', () => {
  for (const [zoom, trialLeft] of measured) {
    it(`zoom ${zoom} -> knob left ${trialLeft} (trial)`, () => {
      expect(zoomSliderX(zoom)).toBeCloseTo(trialLeft, 1); // |Δ| ≤ 0.05; the trial lag itself is ≤ 0.014
    });
  }
  it('clamps out-of-range zoom levels to the track ends', () => {
    expect(zoomSliderX(0.1)).toBe(-1);
    expect(zoomSliderX(10)).toBe(119);
  });
  it('the non-monotonic plateau steps are reproduced (the trial really jumps there)', () => {
    expect(zoomSliderX(0.27)).toBeGreaterThan(zoomSliderX(0.28)); // 0.656 vs -0.516
    expect(zoomSliderX(3.7)).toBeGreaterThan(zoomSliderX(3.71)); // 114.8 vs 113.0
  });
});
