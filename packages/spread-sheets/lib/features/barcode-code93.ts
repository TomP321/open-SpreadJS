/*
 * Code 93 (AIM BC2-1995): 48 values, each 9 modules of three bars + three
 * spaces (widths 1..4). The width vectors below are the specification's
 * codeword table (values 0..46; 43-46 are the ($) (%) (/) (+) shifts used only
 * for full-ASCII). Every symbol ends with start (111141), data + mod-47 check
 * characters C and K, stop (111141) and a single-module termination bar.
 */
const CODE93_WIDTHS = [
  '131112',
  '111213',
  '111312',
  '111411',
  '121113',
  '121212',
  '121311',
  '111114',
  '131211',
  '141111',
  '211113',
  '211212',
  '211311',
  '221112',
  '221211',
  '231111',
  '112113',
  '112212',
  '112311',
  '122112',
  '132111',
  '111123',
  '111222',
  '111321',
  '121122',
  '131121',
  '212112',
  '212211',
  '211122',
  '211221',
  '221121',
  '222111',
  '112122',
  '112221',
  '122121',
  '123111',
  '121131',
  '311112',
  '311211',
  '321111',
  '112131',
  '113121',
  '211131',
  '121221',
  '312111',
  '311121',
  '122211',
];
const CODE93_START_STOP = '111141';
const CODE93_BASIC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%';

/**
 * Code 93 module string (basic alphabet only; null for unsupported
 * characters). Check characters C (weights 1..20 from the right) and K
 * (weights 1..15 including C), both modulo 47, are always appended.
 */
export function encodeCODE93(text: string): string | null {
  const values: number[] = [];
  for (const char of String(text)) {
    const value = CODE93_BASIC.indexOf(char);
    if (value < 0) return null;
    values.push(value);
  }
  const weightedMod47 = (list: number[], limit: number): number => {
    let sum = 0;
    for (let i = 0; i < list.length; i++)
      sum += list[list.length - 1 - i] * ((i % limit) + 1);
    return sum % 47;
  };
  const c = weightedMod47(values, 20);
  const k = weightedMod47([...values, c], 15);
  let widths = CODE93_START_STOP;
  for (const value of [...values, c, k]) widths += CODE93_WIDTHS[value];
  widths += CODE93_START_STOP + '1'; // stop symbol + termination bar
  let modules = '';
  let dark = true;
  for (const digit of widths) {
    modules += (dark ? '1' : '0').repeat(Number(digit));
    dark = !dark;
  }
  return modules;
}

/** Code 93 label (the payload as entered). */
export const code93Label = (text: string): string => String(text);
