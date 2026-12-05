import { TRENDLINE_TYPE } from './trendline-kind.ts';
import type { TrendlineFit, TrendlineOptions } from './trendlines.ts';
import { clean, rSquared } from './trendline-data.ts';
import { movingAverage } from './trendline-average.ts';
import { linearFit } from './trendline-linear.ts';
import {
  constantTerm,
  formatCoefficient,
  polynomialText,
} from './trendline-equation.ts';
import { evalPolynomial, polynomialFit } from './trendline-polynomial.ts';

/**
 * Compute the full trendline fit for one series. `xs` are already the domain
 * x values (1-based category index or the real scatter x). Returns a predictor,
 * the equation/R-squared text, and (for the moving average) a per-point sequence.
 */
export function fitTrendline(
  xsIn: (number | null)[],
  ysIn: (number | null)[],
  options: TrendlineOptions,
): TrendlineFit {
  const { xs, ys } = clean(xsIn, ysIn);
  const none: TrendlineFit = {
    type: options.type,
    valid: false,
    predict: () => null,
    equation: null,
    rSquared: null,
    rSquaredText: null,
  };
  if (!ys.length) return none;
  const intercept = Number.isFinite(options.intercept)
    ? options.intercept
    : undefined;
  const type = options.type;

  if (type === TRENDLINE_TYPE.movingAverage) {
    const sequence = movingAverage(ysIn, options.period ?? 2);
    // predict is unused for the moving average (drawn from the sequence).
    return {
      type,
      valid: sequence.some((v) => v !== null),
      predict: () => null,
      sequence: sequence,
      equation: null,
      rSquared: null,
      rSquaredText: null,
    };
  }

  let predict: (x: number) => number | null = () => null;
  let equation: string | null = null;

  switch (type) {
    case TRENDLINE_TYPE.linear: {
      const fit = linearFit(xs, ys, intercept);
      if (!fit) return none;
      predict = (x) => fit.m * x + fit.b;
      const slope = `${formatCoefficient(fit.m)}x`;
      if (fit.b < 0)
        equation = `y = ${slope} - ${formatCoefficient(Math.abs(fit.b))}`;
      else if (fit.b > 0)
        equation = `y = ${slope} + ${formatCoefficient(fit.b)}`;
      else equation = `y = ${slope}`;
      break;
    }
    case TRENDLINE_TYPE.logarithmic: {
      const logarithmicXs = xs.map((x) => Math.log(x));
      const fit = linearFit(logarithmicXs, ys);
      if (!fit) return none;
      predict = (x) => (x > 0 ? fit.m * Math.log(x) + fit.b : null);
      equation =
        fit.b === 0
          ? `y = ${formatCoefficient(fit.m)}ln(x)`
          : `y = ${formatCoefficient(fit.m)}ln(x)${constantTerm(fit.b)}`;
      break;
    }
    case TRENDLINE_TYPE.exponential: {
      const pos = xs.map((x, i) => ({ x, y: ys[i] })).filter((p) => p.y > 0);
      if (pos.length < 2) return none;
      const fit = linearFit(
        pos.map((p) => p.x),
        pos.map((p) => Math.log(p.y)),
        intercept !== undefined ? Math.log(intercept) : undefined,
      );
      if (!fit) return none;
      const c = Math.exp(fit.b);
      const b = fit.m;
      predict = (x) => c * Math.exp(b * x);
      equation = `y = ${formatCoefficient(c)}e^(${formatCoefficient(b)}x)`;
      break;
    }
    case TRENDLINE_TYPE.power: {
      const pos = xs
        .map((x, i) => ({ x, y: ys[i] }))
        .filter((p) => p.x > 0 && p.y > 0);
      if (pos.length < 2) return none;
      const fit = linearFit(
        pos.map((p) => Math.log(p.x)),
        pos.map((p) => Math.log(p.y)),
      );
      if (!fit) return none;
      const c = Math.exp(fit.b);
      const b = fit.m;
      predict = (x) => (x >= 0 ? c * Math.pow(x, b) : null);
      equation = `y = ${formatCoefficient(c)}x^${formatCoefficient(b)}`;
      break;
    }
    case TRENDLINE_TYPE.polynomial: {
      const order = options.order ?? 2;
      const coeffs = polynomialFit(xs, ys, order, intercept);
      if (!coeffs) return none;
      predict = (x) => evalPolynomial(coeffs, x);
      const degree = Math.max(1, Math.min(6, Math.round(order) || 2));
      equation = polynomialText(coeffs, degree);
      break;
    }
    default:
      return none;
  }

  const r2 = rSquared(xs, ys, predict);
  return {
    type,
    valid: true,
    predict,
    equation,
    rSquared: r2,
    rSquaredText: r2 === null ? null : formatCoefficient(r2),
  };
}
