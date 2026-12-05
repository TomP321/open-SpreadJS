import { getActiveCalcLanguagePackage } from './calc/language-packages.ts';

/** TASK 128 (trial-probed `VERO`/`FALSO` under the active `it` calc language package,
 *  `.probe/t128-probe3.json`): a boolean cell's text follows the language package's
 *  `trueValue`/`falseValue`; without a package it is `TRUE`/`FALSE`. */
export function booleanText(value: boolean): string {
  const pkg = getActiveCalcLanguagePackage();
  return (
    (value ? pkg?.trueValue : pkg?.falseValue) ?? (value ? 'TRUE' : 'FALSE')
  );
}
