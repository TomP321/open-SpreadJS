/** Financial functions. */
import { type DefinedFunction } from './common.ts';
import { FINANCIAL_ANNUITY_FUNCTIONS } from './financial-annuity-functions.ts';
import { FINANCIAL_CASHFLOW_FUNCTIONS } from './financial-cashflow-functions.ts';
import { FINANCIAL_INTEREST_FUNCTIONS } from './financial-interest-functions.ts';
import { FINANCIAL_DEPRECIATION_FUNCTIONS } from './financial-depreciation-functions.ts';
import { FINANCIAL_RETURN_FUNCTIONS } from './financial-return-functions.ts';
import { FINANCIAL_DOLLAR_FUNCTIONS } from './financial-dollar-functions.ts';
import { FINANCIAL_GROWTH_FUNCTIONS } from './financial-growth-functions.ts';

export const FINANCIAL_FUNCTIONS: DefinedFunction[] = [
  ...FINANCIAL_ANNUITY_FUNCTIONS,
  ...FINANCIAL_CASHFLOW_FUNCTIONS,
  ...FINANCIAL_INTEREST_FUNCTIONS,
  ...FINANCIAL_DEPRECIATION_FUNCTIONS,
  ...FINANCIAL_RETURN_FUNCTIONS,
  ...FINANCIAL_DOLLAR_FUNCTIONS,
  ...FINANCIAL_GROWTH_FUNCTIONS,
];

export { numericOrError } from './financial-arguments.ts';
export { collectValues } from './financial-arguments.ts';
export { pmt } from './financial-annuity.ts';
export { fv } from './financial-annuity.ts';
export { pv } from './financial-annuity.ts';
export { nper } from './financial-annuity.ts';
export { irr } from './financial-cashflows.ts';
export { xirr } from './financial-cashflows.ts';
export type { ReferenceValue } from '../values.ts';
export type { ScalarValue } from '../values.ts';
export type { Value } from '../values.ts';
export type { CalcArray } from '../values.ts';
