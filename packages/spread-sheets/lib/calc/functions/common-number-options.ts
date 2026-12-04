export type CoercionMode = 'coerce' | 'ignore' | 'error' | 'zero' | 'allZero';

export interface NumberOptions {
  refText?: CoercionMode;
  refBool?: CoercionMode;
  arrayText?: CoercionMode;
  arrayBool?: CoercionMode;
  refNull?: 'skip' | 'zero';
  directText?: CoercionMode;
  directBool?: CoercionMode;
  errors?: 'raise' | 'skip';
}

export const DEFAULT_NUMBERS: Required<NumberOptions> = {
  refText: 'ignore',
  refBool: 'ignore',
  arrayText: 'ignore',
  arrayBool: 'ignore',
  refNull: 'skip',
  directText: 'error',
  directBool: 'coerce',
  errors: 'raise',
};
