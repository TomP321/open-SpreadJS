/** Additional statistical functions and legacy aliases. */
import { type DefinedFunction } from './common.ts';
import { STAT_EXTRA_TRANSFORM_FUNCTIONS } from './stat-extra-transform-functions.ts';
import { STAT_EXTRA_RANK_PROBABILITY_FUNCTIONS } from './stat-extra-rank-probability-functions.ts';
import { STAT_EXTRA_FIT_FUNCTIONS } from './stat-extra-fit-functions.ts';
import { STAT_EXTRA_PREDICTION_FUNCTIONS } from './stat-extra-prediction-functions.ts';
import { STAT_EXTRA_HYPOTHESIS_FUNCTIONS } from './stat-extra-hypothesis-functions.ts';
import { STAT_EXTRA_ALIAS_FUNCTIONS } from './stat-extra-alias-functions.ts';
import { STAT_EXTRA_DISCRETE_FUNCTIONS } from './stat-extra-discrete-functions.ts';
import { STAT_EXTRA_LEGACY_BETA_CHI_FUNCTIONS } from './stat-extra-legacy-beta-chi-functions.ts';
import { STAT_EXTRA_LEGACY_F_HYPERGEOM_FUNCTIONS } from './stat-extra-legacy-f-hypergeom-functions.ts';
import { STAT_EXTRA_LEGACY_WEIBULL_LOGNORMAL_FUNCTIONS } from './stat-extra-legacy-weibull-lognormal-functions.ts';
import { STAT_EXTRA_GAMMA_FUNCTIONS } from './stat-extra-gamma-functions.ts';

export const STAT_EXTRA_FUNCTIONS: DefinedFunction[] = [
  ...STAT_EXTRA_TRANSFORM_FUNCTIONS,
  ...STAT_EXTRA_RANK_PROBABILITY_FUNCTIONS,
  ...STAT_EXTRA_FIT_FUNCTIONS,
  ...STAT_EXTRA_PREDICTION_FUNCTIONS,
  ...STAT_EXTRA_HYPOTHESIS_FUNCTIONS,
  ...STAT_EXTRA_ALIAS_FUNCTIONS,
  ...STAT_EXTRA_DISCRETE_FUNCTIONS,
  ...STAT_EXTRA_LEGACY_BETA_CHI_FUNCTIONS,
  ...STAT_EXTRA_LEGACY_F_HYPERGEOM_FUNCTIONS,
  ...STAT_EXTRA_LEGACY_WEIBULL_LOGNORMAL_FUNCTIONS,
  ...STAT_EXTRA_GAMMA_FUNCTIONS,
];

export { collectNumbers } from './stat-extra-collect.ts';
export { regress } from './stat-extra-regression.ts';
export { percentRank } from './stat-extra-percent-rank.ts';
export { gammaCdf } from './stat-extra-gamma.ts';
