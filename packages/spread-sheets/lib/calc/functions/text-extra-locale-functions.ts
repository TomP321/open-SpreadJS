import { define, type DefinedFunction } from './common.ts';
import { textArg } from './text.ts';
import { error, ErrorCode } from '../values.ts';

function toHalfWidth(text: string): string {
  let result = '';
  for (const char of text) {
    const code = char.codePointAt(0)!;
    if (code >= 0xff01 && code <= 0xff5e)
      result += String.fromCharCode(code - 0xfee0);
    else if (code === 0x3000) result += ' ';
    else result += char;
  }
  return result;
}

const THAI_DIGITS = [
  'ศูนย์',
  'หนึ่ง',
  'สอง',
  'สาม',
  'สี่',
  'ห้า',
  'หก',
  'เจ็ด',
  'แปด',
  'เก้า',
];

const THAI_PLACES = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];

function thaiInteger(value: number): string {
  if (value === 0) return 'ศูนย์';
  const groups: number[] = [];
  let remaining = Math.floor(value);
  while (remaining > 0) {
    groups.push(remaining % 1_000_000);
    remaining = Math.floor(remaining / 1_000_000);
  }
  const readGroup = (group: number): string => {
    let text = '';
    const digits = String(group).split('').reverse();
    for (let index = digits.length - 1; index >= 0; index--) {
      const digit = Number(digits[index]!);
      if (!digit) continue;
      switch (true) {
        case index === 0 && digit === 1 && digits.length > 1:
          text += 'เอ็ด';
          break;
        case index === 1 && digit === 1:
          text += '';
          break;
        case index === 1 && digit === 2:
          text += 'ยี่';
          break;
        default:
          text += THAI_DIGITS[digit]!;
      }
      text += THAI_PLACES[index] ?? '';
    }
    return text;
  };
  let text = '';
  for (let index = groups.length - 1; index >= 0; index--) {
    const group = groups[index]!;
    if (!group) continue;
    text += readGroup(group);
    if (index > 0) text += 'ล้าน'.repeat(index);
  }
  return text;
}

export function bahtText(value: number): string {
  const sign = value < 0 ? 'ลบ' : '';
  const absolute = Math.abs(value);
  const baht = Math.floor(absolute);
  const satang = Math.round((absolute - baht) * 100);
  return `${sign}${thaiInteger(baht)}บาท${satang ? `${thaiInteger(satang)}สตางค์` : 'ถ้วน'}`;
}

export const TEXT_EXTRA_LOCALE_FUNCTIONS: DefinedFunction[] = [
  define('ASC', 1, 1, (args) => {
    // TASK 124 (measured): the trial renders the number 0 as empty text (ASC(0) -> "", ASC(1) -> "1").
    const value = args.value(0);
    if (typeof value === 'number' && value === 0) return '';
    return toHalfWidth(textArg(args, 0));
  }),
  define('BAHTTEXT', 1, 1, (args) => {
    const value = args.number(0);
    // TASK 124 (measured): BAHTTEXT(0) answers #VALUE!.
    if (value <= 0) return error(ErrorCode.value);
    return bahtText(value);
  }),
];
