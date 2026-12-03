/** Engineering functions: base conversion, bit operations, complex numbers, units. */
import { type DefinedFunction } from './common.ts';
import { ENGINEERING_BASE_FUNCTIONS } from './engineering-base-functions.ts';
import { ENGINEERING_BIT_FUNCTIONS } from './engineering-bit-functions.ts';
import { ENGINEERING_STEP_FUNCTIONS } from './engineering-step-functions.ts';
import { ENGINEERING_COMPLEX_PROPERTIES_FUNCTIONS } from './engineering-complex-properties-functions.ts';
import { ENGINEERING_COMPLEX_ARITHMETIC_FUNCTIONS } from './engineering-complex-arithmetic-functions.ts';
import { ENGINEERING_COMPLEX_POWER_FUNCTIONS } from './engineering-complex-power-functions.ts';
import { ENGINEERING_COMPLEX_LOG_FUNCTIONS } from './engineering-complex-log-functions.ts';
import { ENGINEERING_COMPLEX_TRIG_FUNCTIONS } from './engineering-complex-trig-functions.ts';
import { ENGINEERING_UNIT_FUNCTIONS } from './engineering-unit-functions.ts';
import { ENGINEERING_SPECIAL_FUNCTIONS } from './engineering-special-functions.ts';

export const ENGINEERING_FUNCTIONS: DefinedFunction[] = [
  ...ENGINEERING_BASE_FUNCTIONS,
  ...ENGINEERING_BIT_FUNCTIONS,
  ...ENGINEERING_STEP_FUNCTIONS,
  ...ENGINEERING_COMPLEX_PROPERTIES_FUNCTIONS,
  ...ENGINEERING_COMPLEX_ARITHMETIC_FUNCTIONS,
  ...ENGINEERING_COMPLEX_POWER_FUNCTIONS,
  ...ENGINEERING_COMPLEX_LOG_FUNCTIONS,
  ...ENGINEERING_COMPLEX_TRIG_FUNCTIONS,
  ...ENGINEERING_UNIT_FUNCTIONS,
  ...ENGINEERING_SPECIAL_FUNCTIONS,
];

export { formatComplex } from './engineering-complex.ts';
export { complexParts } from './engineering-complex.ts';
export { convertUnits } from './engineering-unit-functions.ts';
export { unitFactor } from './engineering-unit-functions.ts';
export type { EvalContext } from '../evaluate.ts';
