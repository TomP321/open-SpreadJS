/**
 * Trendline regression maths for charts (TASK 92).
 *
 * Every least-squares family mirrors what a spreadsheet trendline does: the
 * curve is fitted on the (x, y) data, an optional intercept forces the fit
 * through (0, intercept), and the R-squared is computed as 1 - SSres/SStot.
 * The x values are the 1-based category index for category charts or the real
 * x-value for scatter/bubble (see `paint-series.ts`).
 */

export interface TrendlineOptions {
  /** TrendlineType value (see TRENDLINE_TYPE). */
  type: number;
  /** Polynomial degree (2..6); clamped for the polynomial family. */
  order?: number;
  /** Moving-average window size. */
  period?: number;
  /** Forecast beyond the last point (category units / x-range fraction). */
  forward?: number;
  /** Forecast before the first point. */
  backward?: number;
  /** When finite, forces the fit through (0, intercept). */
  intercept?: number;
}

export interface TrendlineFit {
  type: number;
  /** True when there is enough valid data to draw a curve. */
  valid: boolean;
  /** Predicted y at an arbitrary domain x (null when out of the family's domain). */
  predict: (x: number) => number | null;
  /** Per-point y for the moving-average family (null where undefined); others omit it. */
  sequence?: (number | null)[];
  /** Formatted equation, e.g. "y = 0.45x + 2"; null when not meaningful. */
  equation: string | null;
  /** R-squared as a number, null when not meaningful (moving average). */
  rSquared: number | null;
  /** Formatted R-squared value only (without the "R2 = " prefix). */
  rSquaredText: string | null;
}

export { linearFit } from './trendline-linear.ts';

export { polynomialFit, evalPolynomial } from './trendline-polynomial.ts';

export { formatCoefficient } from './trendline-equation.ts';

export { movingAverage } from './trendline-average.ts';

export { fitTrendline } from './trendline-fit.ts';

export { TRENDLINE_TYPE, autoTrendlineName } from './trendline-kind.ts';
