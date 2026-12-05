/** TASK 147: the trial zooms by +/- 10% per button click and clamps to 25%..400%
 *  (probe: 30x `+` -> 290% then capped, 40x `-` -> 25%). */
export const ZOOM_STEP = 0.1;
export const ZOOM_MIN = 0.25;
export const ZOOM_MAX = 4;

/** TASK 147 (battery status.zoom / status.menu): exported for unit tests. */
export function zoomSliderX(value: number): number {
  // TASK 160 re-probe (`.probe/t160/knob-{official,ours}.json`, 14+23 settled points on the
  // trial): the knob sits at the SUB-PIXEL position of the same `k/248` grid used by the click
  // mapping — `left = (k−65)/3 − 2` below 100 % and `left = (k−248)/12 + 59` above — but the
  // trial quantizes the ZOOM to a 0.01 grid first (0.354839 renders at 0.35's position) and
  // carries two end plateaus: for zoom ≤ 0.27 the knob drops the −2 inset (`(k−65)/3`, so 25 %
  // → −1, 0.26 → −0.172, 0.27 → 0.656) and for zoom ≥ 3.71 a −2 lower intercept
  // (`(k−248)/12 + 57`, so 3.71 → 113.016 … 4 → 119). Measured lag of the trial's own render is
  // ≤ 0.014 px — the old integer rounding was up to 2 px off near the track ends (TASK 158's
  // recorded residual, closed here).
  const q =
    Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value)) * 100) / 100;
  const k = q * 248;
  let left: number;
  switch (true) {
    case q <= 0.27:
      left = (k - 65) / 3;
      break;
    case q <= 1:
      left = (k - 65) / 3 - 2;
      break;
    case q <= 3.7:
      left = (k - 248) / 12 + 59;
      break;
    default:
      left = (k - 248) / 12 + 57;
  }
  return Math.max(-1, Math.min(119, left));
}

/**
 * TASK 158 (probes `.probe/t158/v15/v16/v17.json`, 49 click + 13 knob measurements on the
 * trial): the status-bar slider maps the pointer to zoom on an exact `k/248` grid after
 * quantizing x to integer pixels of the 125px track. Upper half (≥100%): `g = 248 + 12·(px−63)`
 * — it passes every measured point, the battery's right-end drag included (`px 123` →
 * `968/248` → `3.90322580645`). Lower half: `g = 65 + 3·px` (verified px 5..58) with a 25%
 * plateau below px 5 and a ±2px 100% plateau around px 60..62. The trial stores the value
 * rounded to 12 significant digits (`0.322580645161`, `3.90322580645`), so the result is
 * formatted the same way.
 */
export function zoomSliderValueAt(
  clientX: number,
  trackLeft: number,
  trackWidth: number,
): number {
  const px = Math.round(((clientX - trackLeft) / trackWidth) * 125);
  let grid: number;
  switch (true) {
    case px < 5:
      grid = 62;
      break;
    case px <= 58:
      grid = 65 + 3 * px;
      break;
    case px <= 62:
      grid = 248;
      break;
    default:
      grid = Math.min(992, 248 + 12 * (px - 63));
  }
  return parseFloat((grid / 248).toPrecision(12));
}
