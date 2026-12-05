import * as SSF from 'ssf';
import type { FormatterState } from './formatter-state.ts';

export const parseMethods = {
  parse(this: FormatterState, input: string, fromSetText = false): unknown {
    const text = input.trim();
    if (!text) return null;
    // TASK 134 (`setText_bool`): the trial's `setText` on a General cell keeps `true`/`false`
    // as TEXT — only the interactive editor coerces them.
    if (/^(true|false)$/i.test(text))
      return fromSetText ? input : text.toLowerCase() === 'true';
    if (this.pattern === '@') return input;
    const culture = this.culture();
    const general = /^general$/i.test(this.pattern);
    // TASK 134 (`setText_date` vs `setText_fmtdate`): `setText` parses dates only when the
    // cell carries a DATE pattern — a General cell keeps the raw text (`4/5/2024` stays a
    // string), while the editor (fromSetText = false) still parses them.
    if (
      (general || SSF.is_date(this.pattern)) &&
      (!fromSetText || SSF.is_date(this.pattern)) &&
      /[\d]/.test(text)
    ) {
      const date = this.parseDate(text, culture);
      if (date) return date;
    }
    const num = this.parseNumber(text, culture, !fromSetText);
    if (num !== null) return num;
    return general ? input : null;
  },
};
