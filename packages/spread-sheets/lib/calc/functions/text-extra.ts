/** Additional text and locale functions. */
import { type DefinedFunction } from './common.ts';
import { TEXT_EXTRA_LOCALE_FUNCTIONS } from './text-extra-locale-functions.ts';
import { TEXT_EXTRA_WEB_FUNCTIONS } from './text-extra-web-functions.ts';
import { TEXT_EXTRA_PIVOT_CURRENCY_FUNCTIONS } from './text-extra-pivot-currency-functions.ts';
import { TEXT_EXTRA_BYTE_FUNCTIONS } from './text-extra-byte-functions.ts';

export const TEXT_EXTRA_FUNCTIONS: DefinedFunction[] = [
  ...TEXT_EXTRA_LOCALE_FUNCTIONS,
  ...TEXT_EXTRA_WEB_FUNCTIONS,
  ...TEXT_EXTRA_PIVOT_CURRENCY_FUNCTIONS,
  ...TEXT_EXTRA_BYTE_FUNCTIONS,
];

export { byteLength } from './text-extra-byte.ts';
export { byteSliceLeft } from './text-extra-byte.ts';
export { byteSliceRight } from './text-extra-byte.ts';
export { bahtText } from './text-extra-locale-functions.ts';
