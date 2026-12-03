import { alias } from './stat-extra-alias.ts';
import { type DefinedFunction } from './common.ts';

export const STAT_EXTRA_ALIAS_FUNCTIONS: DefinedFunction[] = [
  alias('BETADIST', 'BETA.DIST', 3, 5),
  alias('BETAINV', 'BETA.INV', 3, 5),
  alias('CHIDIST', 'CHISQ.DIST.RT', 2, 2),
  alias('CHIINV', 'CHISQ.INV.RT', 2, 2),
  alias('COVAR', 'COVARIANCE.P', 2, 2),
  alias('FDIST', 'F.DIST.RT', 3, 3),
  alias('FINV', 'F.INV.RT', 3, 3),
  alias('HYPGEOMDIST', 'HYPGEOM.DIST', 4, 4),
  alias('WEIBULL', 'WEIBULL.DIST', 4, 4),
  alias('LOGNORMDIST', 'LOGNORM.DIST', 1, 3),
];
