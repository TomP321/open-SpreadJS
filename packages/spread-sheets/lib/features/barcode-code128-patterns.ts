/*
 * Code 128 (ISO/IEC 15417:2007): 106 patterns of six elements (three bars,
 * three spaces, widths 1..4, 11 modules) + the 7-element stop (2331112 + a
 * final 2-module bar counted in the widths). Values 0..102 are data/function,
 * 103..105 are Start A/B/C and 106 is Stop. The check character is the
 * weighted (start included, first two symbols weight 1) sum modulo 103.
 */
const CODE128_PATTERNS = [
  '212222',
  '222122',
  '222221',
  '121223',
  '121322',
  '131222',
  '122213',
  '122312',
  '132212',
  '221213',
  '221312',
  '231212',
  '112232',
  '122132',
  '122231',
  '113222',
  '123122',
  '123221',
  '223211',
  '221132',
  '221231',
  '213212',
  '223112',
  '312131',
  '311222',
  '321122',
  '321221',
  '312212',
  '322112',
  '322211',
  '212123',
  '212321',
  '232121',
  '111323',
  '131123',
  '131321',
  '112313',
  '132113',
  '132311',
  '211313',
  '231113',
  '231311',
  '112133',
  '112331',
  '132131',
  '113123',
  '113321',
  '133121',
  '313121',
  '211331',
  '231131',
  '213113',
  '213311',
  '213131',
  '311123',
  '311321',
  '331121',
  '312113',
  '312311',
  '332111',
  '314111',
  '221411',
  '431111',
  '111224',
  '111422',
  '121124',
  '121421',
  '141122',
  '141221',
  '112214',
  '112412',
  '122114',
  '122411',
  '142112',
  '142211',
  '241211',
  '221114',
  '413111',
  '241112',
  '134111',
  '111242',
  '121142',
  '121241',
  '114212',
  '124112',
  '124211',
  '411212',
  '421112',
  '421211',
  '212141',
  '214121',
  '412121',
  '111143',
  '111341',
  '131141',
  '114113',
  '114311',
  '411113',
  '411311',
  '113141',
  '114131',
  '311141',
  '411131',
  '211412',
  '211214',
  '211232',
  '233111',
];
const CODE128_STOP = '2331112';
export const CODE128_FNC1 = 102;
export const CODE128_CODE_A = 101;
export const CODE128_CODE_B = 100;
export const CODE128_CODE_C = 99;
export const CODE128_SHIFT = 98;
export function code128Finish(start: number, values: number[]): string {
  const all = [start, ...values];
  let sum = start;
  for (let i = 1; i < all.length; i++) sum += all[i] * i;
  const check = sum % 103;
  let widths = CODE128_PATTERNS[start];
  for (const value of values) widths += CODE128_PATTERNS[value];
  widths += CODE128_PATTERNS[check] + CODE128_STOP;
  let modules = '';
  let dark = true;
  for (const digit of widths) {
    modules += (dark ? '1' : '0').repeat(Number(digit));
    dark = !dark;
  }
  return modules;
}
