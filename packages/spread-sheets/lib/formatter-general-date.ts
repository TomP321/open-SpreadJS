import * as SSF from 'ssf';
import type { CultureInfo } from './culture.ts';
import { dateSerialForSSF } from './formatter-date-serial.ts';

/**
 * TASK 156 item 6: `General` text of a Date the `ssf` engine cannot render (serials < 1, the
 * epoch day 1899-12-30 carrying a pure time). Only the numeric pattern tokens the built-in
 * cultures use (`M/d/yyyy`, `dd/MM/yyyy`, `yyyy/MM/dd`, `yyyy-MM-dd`) are expanded; the time is
 * the `h:mm:ss` form `ssf` prints (unpadded 24-hour hour, padded minutes/seconds).
 */
function generalDateText(
  date: Date,
  pattern: string,
  hasTime: boolean,
): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  const tokens: Record<string, string> = {
    yyyy: String(date.getFullYear()),
    MM: pad(date.getMonth() + 1),
    dd: pad(date.getDate()),
    M: String(date.getMonth() + 1),
    d: String(date.getDate()),
  };
  let text = '';
  for (let i = 0; i < pattern.length;) {
    const key = ['yyyy', 'MM', 'dd', 'M', 'd'].find((k) =>
      pattern.startsWith(k, i),
    );
    if (key) {
      text += tokens[key];
      i += key.length;
    } else {
      text += pattern[i];
      i++;
    }
  }
  if (hasTime)
    text += ` ${date.getHours()}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  return text;
}

export function formatGeneralDate(
  value: Date,
  raw: number,
  culture: CultureInfo,
): string {
  const date = value;
  const hasTime =
    date.getHours() ||
    date.getMinutes() ||
    date.getSeconds() ||
    date.getMilliseconds();
  /* TASK 114: the `General` text of a Date follows the culture's short date pattern
   * (it-IT `dd/MM/yyyy`: day first, like the Italian `General` number separators of
   * TASK 91). Two cultures are measured on the trial instead of derived: en-US is
   * `M/d/yyyy` (same output as the old hard-coded pattern) and ja-JP `yyyy-MM-dd`
   * (measured `2026-11-25`, NOT its `yyyy/MM/dd` short pattern). */
  let datePattern = culture.DateTimeFormat.shortDatePattern ?? 'M/d/yyyy';
  if (culture.name().toLowerCase() === 'ja-jp') datePattern = 'yyyy-MM-dd';
  if (raw < 1) {
    // TASK 156 item 6 (`.probe/t156/gen.mjs`): an epoch-day instant (serial < 1 — what an
    // Excel `15:30` paste stores) leaves nothing for `ssf` after the TASK 124 shift, and the
    // trial renders `12/30/1899 15:30:00`. The bundled short patterns are numeric, so render
    // the tokens from the Date components directly for those serials.
    return generalDateText(date, datePattern, !!hasTime);
  }
  return SSF.format(
    hasTime ? `${datePattern} h:mm:ss` : datePattern,
    dateSerialForSSF(raw),
  );
}
