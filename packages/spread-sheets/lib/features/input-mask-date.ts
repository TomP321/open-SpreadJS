import type { MaskOptions } from './input-mask-options.ts';

/* Calendar patterns (yyyy yy MM M dd d HH H hh h mm m ss s tt t plus separators) use a
 * field-based parser: each token consumes its digits from the typed text and is padded with
 * the placeholder (editing) or zeros (committed) up to its width. */
export const DATE_TOKEN = /^(yyyy|yy|MM|M|dd|d|HH|H|hh|h|mm|m|ss|s|tt|t)/;
const DATE_WIDTHS: Record<
  string,
  { min: number; max: number; limit?: number }
> = {
  yyyy: { min: 4, max: 4 },
  yy: { min: 2, max: 2 },
  MM: { min: 2, max: 2, limit: 12 },
  M: { min: 1, max: 2, limit: 12 },
  dd: { min: 2, max: 2, limit: 31 },
  d: { min: 1, max: 2, limit: 31 },
  HH: { min: 2, max: 2, limit: 23 },
  H: { min: 1, max: 2, limit: 23 },
  hh: { min: 2, max: 2, limit: 12 },
  h: { min: 1, max: 2, limit: 12 },
  mm: { min: 2, max: 2, limit: 59 },
  m: { min: 1, max: 2, limit: 59 },
  ss: { min: 2, max: 2, limit: 59 },
  s: { min: 1, max: 2, limit: 59 },
  tt: { min: 2, max: 2 },
  t: { min: 1, max: 1 },
};
/** A calendar pattern contains at least one date/time token and only tokens + separators. */
export function isDatePattern(pattern: string): boolean {
  return (
    /(yyyy|yy|MM|M|dd|d|HH|H|hh|h|mm|m|ss|s|tt|t)/.test(pattern) &&
    /^(?:yyyy|yy|MM|M|dd|d|HH|H|hh|h|mm|m|ss|s|tt|t|[/: ,.\-\u2013])+$/.test(
      pattern,
    )
  );
}
export function applyDateMask(
  text: string,
  options: MaskOptions,
  editing: boolean,
): string {
  const placeholder = options.placeholder || '_';
  const chars = [...text];
  let cursor = 0,
    out = '';
  let i = 0;
  const pattern = options.pattern;
  while (i < pattern.length) {
    const token = DATE_TOKEN.exec(pattern.slice(i));
    if (token) {
      i += token[0].length;
      const width = DATE_WIDTHS[token[0]];
      if (token[0] === 'tt' || token[0] === 't') {
        const rest = chars.slice(cursor).join('').trimStart().toLowerCase();
        let meridiem = '';
        if (rest.startsWith('p')) meridiem = token[0] === 't' ? 'P' : 'PM';
        else if (rest.startsWith('a')) meridiem = token[0] === 't' ? 'A' : 'AM';
        if (meridiem) {
          out += meridiem;
          cursor += rest.startsWith('pm') || rest.startsWith('am') ? 2 : 1;
        } else if (editing || !options.excludePlaceholder)
          out += placeholder.repeat(width.min);
        continue;
      }
      let digits = '';
      while (
        digits.length < width.max &&
        cursor < chars.length &&
        /\d/.test(chars[cursor])
      ) {
        // A token with a value limit only takes another digit while the pair stays in range.
        if (
          width.limit !== undefined &&
          digits.length === width.max - 1 &&
          Number(digits + chars[cursor]) > width.limit
        )
          break;
        digits += chars[cursor++];
      }
      if (editing)
        out +=
          digits + placeholder.repeat(Math.max(0, width.min - digits.length));
      else if (digits) out += digits.padStart(width.min, '0');
      else if (!options.excludePlaceholder) out += '0'.repeat(width.min);
      continue;
    }
    const ch = pattern[i++];
    while (
      cursor < chars.length &&
      !/\d|[ap]/i.test(chars[cursor]) &&
      chars[cursor] === ch
    )
      cursor++;
    if (editing || !options.excludeLiteral) out += ch;
  }
  return out;
}
