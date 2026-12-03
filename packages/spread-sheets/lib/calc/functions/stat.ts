/** Statistical functions. */
import { type DefinedFunction } from './common.ts';
import { STAT_SUMMARY_FUNCTIONS } from './stat-summary-functions.ts';
import { STAT_ORDER_FUNCTIONS } from './stat-order-functions.ts';
import { STAT_VARIANCE_FUNCTIONS } from './stat-variance-functions.ts';
import { STAT_REGRESSION_FUNCTIONS } from './stat-regression-functions.ts';
import { STAT_MOMENT_FUNCTIONS } from './stat-moment-functions.ts';
import { STAT_FREQUENCY_FUNCTIONS } from './stat-frequency-functions.ts';
import { STAT_NORMAL_FUNCTIONS } from './stat-normal-functions.ts';
import { STAT_BINOMIAL_FUNCTIONS } from './stat-binomial-functions.ts';
import { STAT_POISSON_EXPONENTIAL_FUNCTIONS } from './stat-poisson-exponential-functions.ts';
import { STAT_STUDENT_FUNCTIONS } from './stat-student-functions.ts';
import { STAT_CHI_SQUARE_FUNCTIONS } from './stat-chi-square-functions.ts';
import { STAT_F_FUNCTIONS } from './stat-f-functions.ts';
import { STAT_GAMMA_FUNCTIONS } from './stat-gamma-functions.ts';
import { STAT_BETA_WEIBULL_FUNCTIONS } from './stat-beta-weibull-functions.ts';
import { STAT_LOGNORMAL_CONFIDENCE_FUNCTIONS } from './stat-lognormal-confidence-functions.ts';
import { STAT_DISCRETE_FUNCTIONS } from './stat-discrete-functions.ts';

export const STAT_FUNCTIONS: DefinedFunction[] = [
  ...STAT_SUMMARY_FUNCTIONS,
  ...STAT_ORDER_FUNCTIONS,
  ...STAT_VARIANCE_FUNCTIONS,
  ...STAT_REGRESSION_FUNCTIONS,
  ...STAT_MOMENT_FUNCTIONS,
  ...STAT_FREQUENCY_FUNCTIONS,
  ...STAT_NORMAL_FUNCTIONS,
  ...STAT_BINOMIAL_FUNCTIONS,
  ...STAT_POISSON_EXPONENTIAL_FUNCTIONS,
  ...STAT_STUDENT_FUNCTIONS,
  ...STAT_CHI_SQUARE_FUNCTIONS,
  ...STAT_F_FUNCTIONS,
  ...STAT_GAMMA_FUNCTIONS,
  ...STAT_BETA_WEIBULL_FUNCTIONS,
  ...STAT_LOGNORMAL_CONFIDENCE_FUNCTIONS,
  ...STAT_DISCRETE_FUNCTIONS,
];

export { collect } from './stat-collect.ts';
export { mean } from './stat-moments.ts';
export { variance } from './stat-moments.ts';
export { percentile } from './stat-order.ts';
export { binomialPmf } from './stat-probability.ts';
export type { Worksheet } from '../../worksheet.ts';
export type { Value } from '../values.ts';
export type { ReferenceValue } from '../values.ts';
