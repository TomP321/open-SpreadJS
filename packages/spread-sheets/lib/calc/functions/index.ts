import { SPARKLINE_FUNCTIONS } from './sparklines.ts';
import { IMAGE_FUNCTIONS } from './image.ts';
import { registerFunctions } from '../evaluate.ts';
import { MATH_FUNCTIONS } from './math.ts';
import { LOGICAL_FUNCTIONS } from './logical.ts';
import { TEXT_FUNCTIONS } from './text.ts';
import { STAT_FUNCTIONS } from './stat.ts';
import { LOOKUP_FUNCTIONS } from './lookup.ts';
import { DYNAMIC_FUNCTIONS } from './dynamic.ts';
import { DATE_FUNCTIONS } from './date.ts';
import { FINANCIAL_FUNCTIONS } from './financial.ts';
import { ENGINEERING_FUNCTIONS } from './engineering.ts';
import { STAT_EXTRA_FUNCTIONS } from './stat-extra.ts';
import { DATABASE_FUNCTIONS } from './database.ts';
import { FINANCIAL_EXTRA_FUNCTIONS } from './financial-extra.ts';
import { TEXT_EXTRA_FUNCTIONS } from './text-extra.ts';
import { MISC_FUNCTIONS } from './misc.ts';
import { TABLE_INTERNAL_FUNCTIONS } from './table-internal.ts';

registerFunctions([
  ...SPARKLINE_FUNCTIONS,
  ...IMAGE_FUNCTIONS,
  ...MATH_FUNCTIONS,
  ...LOGICAL_FUNCTIONS,
  ...TEXT_FUNCTIONS,
  ...STAT_FUNCTIONS,
  ...LOOKUP_FUNCTIONS,
  ...DYNAMIC_FUNCTIONS,
  ...DATE_FUNCTIONS,
  ...FINANCIAL_FUNCTIONS,
  ...ENGINEERING_FUNCTIONS,
  ...STAT_EXTRA_FUNCTIONS,
  ...DATABASE_FUNCTIONS,
  ...FINANCIAL_EXTRA_FUNCTIONS,
  ...TEXT_EXTRA_FUNCTIONS,
  ...MISC_FUNCTIONS,
  ...TABLE_INTERNAL_FUNCTIONS,
]);

export {
  MATH_FUNCTIONS,
  LOGICAL_FUNCTIONS,
  TEXT_FUNCTIONS,
  STAT_FUNCTIONS,
  LOOKUP_FUNCTIONS,
  DYNAMIC_FUNCTIONS,
};
