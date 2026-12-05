import type { CultureInfo } from './culture.ts';
import { tokenMask } from './formatter-token-mask.ts';

const MERIDIEM_TOKEN = /(?<![a-zA-Z])(?:tt|t)(?![a-zA-Z])/g;
const TIME_TOKEN =
  /(?<![a-zA-Z])(?:AM\/PM|A\/P|yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|hh|h|HH|H|mm|m|ss|s)(?![a-zA-Z])/;
const HOUR_24 = /(?<![a-zA-Z])(?:HH|H)(?![a-zA-Z])/;
const HOUR_12 = /(?<![a-zA-Z])(?:hh|h)(?![a-zA-Z])/;

/**
 * TASK 155 item 1 (probe `.probe/t155/so4.json` `time_formats`, measured on the trial): `tt` and `t`
 * are the trial's meridiem tokens and they follow the HOUR token they sit next to — `h:mm tt` on
 * 22:30 is "10:30 PM", `hh:mm tt` is "10:30 PM", `h:mm t` is "10:30 P", while the 24-hour tokens
 * keep their clock beside the designator: `H:mm tt` and `HH:mm tt` give "22:30 PM". A lone `tt`/`t`
 * (no other date or time placeholder in the section) is plain text ("tt").
 *
 * The bundled `ssf` engine has no `tt`/`t` token — it echoed them literally, which is why our cells
 * showed "22:30 tt" — and its `AM/PM`/`A/P` tokens force the 12-hour clock on EVERY hour token, so
 * it cannot express "24-hour clock + designator" either. The tokens are therefore rewritten before
 * the engine sees them: `tt` → `AM/PM`, `t` → `A/P` for a 12-hour section, and for a 24-hour section
 * the designator is written as ENGINE-ESCAPED literals (each character behind a backslash), which
 * `ssf` copies verbatim without switching the clock. `localizeDate` below turns the English
 * designators into the culture's own.
 */
export function meridiemDateCode(
  code: string,
  date: Date | null,
  culture: CultureInfo,
): string | null {
  const mask = tokenMask(code);
  const hits = [...mask.matchAll(MERIDIEM_TOKEN)];
  if (!hits.length) return null;
  if (!TIME_TOKEN.test(mask.replace(MERIDIEM_TOKEN, '!'))) return null;
  const clock24 = HOUR_24.test(mask) && !HOUR_12.test(mask);
  let designator = 'PM';
  if (date)
    designator =
      (date.getHours() >= 12
        ? culture.DateTimeFormat.pmDesignator
        : culture.DateTimeFormat.amDesignator) || 'PM';
  let out = '';
  let at = 0;
  for (const hit of hits) {
    out += code.slice(at, hit.index);
    if (clock24) {
      const text = hit[0] === 'tt' ? designator : designator.slice(0, 1);
      out += [...text].map((char) => `\\${char}`).join('');
    } else out += hit[0] === 'tt' ? 'AM/PM' : 'A/P';
    at = hit.index + hit[0].length;
  }
  return out + code.slice(at);
}
