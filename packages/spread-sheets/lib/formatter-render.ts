import * as SSF from 'ssf';
import type { FormatterState } from './formatter-state.ts';
import type { FormattedData } from './formatter-data.ts';
import { GeneralFormatter } from './formatter-general.ts';
import { booleanText } from './formatter-boolean.ts';
import { cultureLocalFormat } from './formatter-culture-pattern.ts';
import { sectionFor, colors } from './formatter-sections.ts';
import {
  dateToSerial,
  dateSerialForSSF,
  serialToDate,
} from './formatter-date-serial.ts';
import { formatGeneralDate } from './formatter-general-date.ts';
import { renderNumberSection } from './formatter-render-number.ts';
import { meridiemDateCode } from './formatter-meridiem.ts';
import { warnUnparsable } from './formatter-loose-number.ts';

export const renderMethods = {
  format(this: FormatterState, value: unknown, data?: FormattedData): string {
    if (value == null) return '';
    if (typeof value === 'boolean') return booleanText(value);
    // SSF accepts primitive text/numbers, whereas the public formatter also
    // accepts calculation errors, arrays and arbitrary application objects.
    if (typeof value === 'object' && !(value instanceof Date))
      return String(value);
    if (typeof value === 'number' && !Number.isFinite(value))
      return String(value);
    const culture = this.culture();
    // TASK 116: a swapped-separator culture (it-IT) reads its own code punctuation.
    const format = cultureLocalFormat(this.pattern, culture);
    const chosen = sectionFor(format, value);
    // TASK 155 item 5 (`so4` `condition_sections`): no conditional section matched — the trial shows
    // the value the General way (`5` with `[>1000]0;[<0]0` -> "5").
    if (chosen === null)
      return new GeneralFormatter('General', this.cultureName).format(
        value,
        data,
      );
    const section = chosen;
    const color = section.match(colors)?.[1];
    if (color && data) {
      data.value = color;
      data.conditionalForeColor = color;
    }
    const raw = value instanceof Date ? dateToSerial(value) : value;
    // TASK 91 (2b): a numeric value formatted with `General` must still localise its decimal
    // and group separators with the current culture (the trial shows `396,5` under it-it).
    const general = format.toLowerCase() === 'general';
    let numericGeneral = general && typeof raw === 'number';
    let text: string;
    if (general && typeof raw === 'number' && !(value instanceof Date)) {
      // TASK 91: the trial's `General` text of a number is its `String()` form (`1234567890123`,
      // `-1e-12`, `1e+21` — not the 11-digit scientific form the SSF engine produces); the
      // culture's separators are applied below by `localizeNumber`. A Date keeps the date text
      // below (its serial number must never leak into `getText`).
      text = String(raw);
    } else if (general && value instanceof Date) {
      // raw is the date serial when value is a Date; TS cannot correlate the two variables.
      text = formatGeneralDate(value, raw as number, culture);
    } else {
      try {
        if (typeof raw === 'number' && !SSF.is_date(section)) {
          text = renderNumberSection(format, section, raw);
        } else {
          // TASK 155 item 1: `tt`/`t` are rewritten into tokens the engine understands (see
          // `meridiemDateCode`); every other date code goes to SSF unchanged.
          let date: Date | null = null;
          if (value instanceof Date) date = value;
          else if (typeof raw === 'number') date = serialToDate(raw);
          const code = meridiemDateCode(format, date, culture);
          // Legacy SSF path forwards the original primitive even when its declared type is narrower.
          text = SSF.format(
            code ?? format,
            SSF.is_date(section) && typeof raw === 'number'
              ? dateSerialForSSF(raw, section)
              : (raw as number | string),
          );
        }
      } catch {
        // TASK 116 (measured on the trial): a code the engine cannot parse still renders the
        // value the `General` way (`#]##0[00` -> "1234.5"), the cell is never left broken. The
        // unsupported pattern is warned once instead of throwing on every repaint.
        warnUnparsable(format);
        if (value instanceof Date) {
          text = SSF.format(
            value.getHours() ||
              value.getMinutes() ||
              value.getSeconds() ||
              value.getMilliseconds()
              ? 'm/d/yyyy h:mm:ss'
              : 'm/d/yyyy',
            // raw was computed from this Date, but its type is not correlated with value.
            raw as number,
          );
        } else text = String(raw);
        numericGeneral = true;
      }
    }
    if (SSF.is_date(section)) text = this.localizeDate(text, culture);
    else text = this.localizeNumber(text, culture, section, numericGeneral);
    if (data) data.content = this.content(text, culture);
    return text;
  },
};
