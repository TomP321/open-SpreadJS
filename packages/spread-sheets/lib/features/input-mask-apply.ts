import type { MaskOptions } from './input-mask-options.ts';
import { isDatePattern, applyDateMask } from './input-mask-date.ts';
import { units } from './input-mask-units.ts';

export function applyMask(
  text: string,
  options: MaskOptions,
  editing = false,
): string {
  return applyMaskInfo(text, options, editing).value;
}
/** Like applyMask but also reports the caret position right after the last typed (non-placeholder) character. */
export function applyMaskInfo(
  text: string,
  options: MaskOptions,
  editing = false,
): { value: string; caret: number } {
  if (isDatePattern(options.pattern))
    return {
      value: applyDateMask(text, options, editing),
      caret: editing ? Math.max(0, text.length) : 0,
    };
  const parsed = units(options.pattern),
    chars = [...text],
    placeholder = options.placeholder || '_';
  let cursor = 0,
    result = '',
    caret = 0;
  for (const unit of parsed) {
    if (unit.literal !== undefined) {
      if (chars[cursor] === unit.literal) cursor++;
      if (editing || !options.excludeLiteral)
        result += unit.literal.repeat(Math.min(unit.min, 10000));
      continue;
    }
    if (unit.alternatives) {
      const remaining = chars.slice(cursor).join('');
      const choice =
        unit.alternatives.find(
          (s) =>
            s.toLowerCase().startsWith(remaining.toLowerCase()) ||
            remaining.toLowerCase().startsWith(s.toLowerCase()),
        ) ?? unit.alternatives[0];
      result += choice;
      cursor += choice.length;
      if (remaining) caret = result.length;
      continue;
    }
    let consumed = 0;
    while (
      cursor < chars.length &&
      consumed < unit.max &&
      result.length < 100000
    ) {
      const ch = chars[cursor++];
      if (ch === placeholder) {
        if (editing || !options.excludePlaceholder) result += placeholder;
        consumed++;
        continue;
      }
      if (!unit.test?.test(ch)) continue;
      if (unit.transform === 'upper') result += ch.toUpperCase();
      else if (unit.transform === 'lower') result += ch.toLowerCase();
      else result += ch;
      consumed++;
      caret = result.length;
    }
    if (consumed < unit.min && (editing || !options.excludePlaceholder))
      result += placeholder.repeat(Math.min(10000, unit.min - consumed));
  }
  return { value: result, caret };
}
