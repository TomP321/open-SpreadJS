import { alwaysValue } from './table-internal-report-functions.ts';
import { type DefinedFunction } from './common.ts';

export const TABLE_INTERNAL_WINDOW_FUNCTIONS: DefinedFunction[] = [
  // TASK 124 (measured): FIRSTVALUE/LASTVALUE/LAG/LEAD/NTHVALUE answer #VALUE! even for an
  // error argument (no propagation outside their frame).
  alwaysValue('FIRSTVALUE', 1, 1, false),
  alwaysValue('LASTVALUE', 1, 1, false),
  alwaysValue('LAG', 1, 3, false),
  alwaysValue('LEAD', 1, 3, false),
  alwaysValue('NTHVALUE', 1, 2, false),
  alwaysValue('QUERY', 1, 3, false), // measured: even an error argument answers #VALUE!
  alwaysValue('WINDOW', 1, 4, false),
  alwaysValue('REMOVEFILTERS', 0, 255), // measured: () and (D1,…) -> #VALUE! vs #DIV/0! hmm
  alwaysValue('TRIGGERFIELDVALUE', 1, 2),
  alwaysValue('FRAMEGROUPS', 1, 3, false),
  alwaysValue('FRAMERANGE', 1, 3, false),
  alwaysValue('FRAMEROWS', 1, 3, false),
  alwaysValue('SJS.TABLE', 3, 255, false),
];
