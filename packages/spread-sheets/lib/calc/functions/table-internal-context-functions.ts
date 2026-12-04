import { zeroHelper, alwaysValue } from './table-internal-report-functions.ts';
import { define, type DefinedFunction } from './common.ts';

export const TABLE_INTERNAL_CONTEXT_FUNCTIONS: DefinedFunction[] = [
  // Internal helpers without their table/frame context — measured constant answers.
  zeroHelper('CUMEDIST'),
  zeroHelper('DENSERANK'),
  zeroHelper('ROWNUMBER'),
  zeroHelper('W_RANK'),
  zeroHelper('W_PERCENTRANK'),
  // TASK 124 (measured): LEVEL()/LEVELROWNUMBER() answer #VALUE! outside their frame context.
  alwaysValue('LEVEL', 0, 0),
  alwaysValue('LEVELROWNUMBER', 0, 0),
  define('SERIES', 4, 5, () => 0), // chart helper: measured 0 for every battery argument
  define('SERIESDATALABELSRANGE', 1, 1, () => 0),
];
