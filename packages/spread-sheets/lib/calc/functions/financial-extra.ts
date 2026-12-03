/** Additional financial functions: coupons, bonds, discount instruments. */
import { type DefinedFunction } from './common.ts';
import { FINANCIAL_COUPON_FUNCTIONS } from './financial-coupon-functions.ts';
import { FINANCIAL_BOND_FUNCTIONS } from './financial-bond-functions.ts';
import { FINANCIAL_DISCOUNT_FUNCTIONS } from './financial-discount-functions.ts';
import { FINANCIAL_MATURITY_FUNCTIONS } from './financial-maturity-functions.ts';
import { FINANCIAL_TBILL_FUNCTIONS } from './financial-tbill-functions.ts';
import { FINANCIAL_ACCRUAL_FUNCTIONS } from './financial-accrual-functions.ts';
import { FINANCIAL_AMORTIZATION_FUNCTIONS } from './financial-amortization-functions.ts';
import { FINANCIAL_ODD_COUPON_FUNCTIONS } from './financial-odd-coupons.ts';

export const FINANCIAL_EXTRA_FUNCTIONS: DefinedFunction[] = [
  ...FINANCIAL_COUPON_FUNCTIONS,
  ...FINANCIAL_BOND_FUNCTIONS,
  ...FINANCIAL_DISCOUNT_FUNCTIONS,
  ...FINANCIAL_MATURITY_FUNCTIONS,
  ...FINANCIAL_TBILL_FUNCTIONS,
  ...FINANCIAL_ACCRUAL_FUNCTIONS,
  ...FINANCIAL_AMORTIZATION_FUNCTIONS,
  ...FINANCIAL_ODD_COUPON_FUNCTIONS,
];

export { priceValue } from './financial-bond-values.ts';
export { yieldValue } from './financial-bond-values.ts';
export { couponSchedule } from './financial-coupon-schedule.ts';
export { numericResult } from './financial-bond-arguments.ts';
