import { CultureManager } from './culture.ts';
import {
  escape,
  isGrouped,
  decimals,
  currencySymbol,
} from './auto-format-culture.ts';
export {
  autoFormatterCache,
  storedAutoFormatter,
} from './auto-format-cache.ts';

/**
 * TASK 138 (battery `e-type-*-commit`, Windows, measured value by value on the trial through the
 * paired Designer battery in `apps/designer-compare/.probe/t138`): when a VALUE is typed into a
 * cell and committed with Enter/Tab, the trial recognises the number format the text carries and
 * caches it on the cell as its AUTOMATIC format. The cache lives in the cell style's private
 * `_autoFormatter` slot (probed live: the stored style's own keys are `['_id', '_autoFormatter']`),
 * `toJSON()` writes it as `autoFormatter`, and the cell TEXT uses it — while `getStyle().formatter`,
 * `getActualStyle().formatter` and `getFormatter()` all keep answering unset (live probe after
 * typing `50%`: value `0.5`, `getText() === '50%'`, `getFormatter() === undefined`). The write is a
 * second cell change: it is the extra `CellChanged` the trial fires after the commit's
 * `ValueChanged` (e-undo replays it FIRST, as the reverse of the transaction).
 *
 * The measured pattern table (en-US):
 *   `50%` → `0%`             `50.25%` → `0.00%`   `$1,234.56` → `$#,##0.00;[Red]($#,##0.00)`
 *   `1,234` → `#,##0`        `1E+05` → `0.00E+00`
 *   `1/2/2026` → `M/d/yyyy`  `2026-01-02` → `M/d/yyyy`  `1/2` → `d-mmm`
 *   `3:45` → `h:mm`          `3:45 PM` → `h:mm tt`  `1/2/2026 3:45 PM` → `M/d/yyyy h:mm`
 *   `0.5`, `plain`, a formula commit and text that did not parse (the Italian `11/29/2026` of
 *   battery `e-ctrl-semi-it`, which stays a string) → an empty `autoFormatter`, no cache.
 * The same recognition runs on the trial's paste path (TASK 130 measured the `M/d/yyyy h:mm` and
 * `h:mm tt` rules there); this module is the keyboard/edit path's own copy, so the clipboard layer
 * stays independent.
 */
const PERCENT = /^-?\d+(?:[.,]\d+)?%$/;
/* TASK 155 item 1 (probe `.probe/t155/q-trial.json`, battery `ec_*`): the trial recognises a
 * currency text by the CULTURE symbol only — `$5`, `$1,234`, `$0.5`, `$-5`, `($5)` cache a currency
 * pattern, while `€5`, `¥ 5`, `£5` stay plain STRINGS with an empty marker. A sign may sit after the
 * symbol (`$-5` -> -5, shown `($5)` by the format's red/parenthesis section). */
/** A currency text checked against the culture's own currency symbol (`$5`, `$-5`, `($5)`,
 *  `$1,234.56`; NOT `€5` under en-US — probe `q-trial` `ec_13`/`ec_14`). */
const CURRENCY_TEST = (text: string, symbol: string): boolean =>
  new RegExp(
    `^\\(?${escape(symbol)}\\s?-?\\d+(?:[.,]\\d{3})*(?:[.,]\\d+)?\\)?$`,
  ).test(text);
const SCIENTIFIC = /^-?\d+(?:[.,]\d+)?[eE][+-]?\d+$/;
const CLOCK = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\m?\.?)?$/i;
const DATE_YMD = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/;
const DATE_DMY =
  /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\m?\.?)?)?$/i;
const DATE_MD = /^(\d{1,2})[/.-](\d{1,2})$/;
const TRAILING_CLOCK = /(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\m?\.?)?$/i;

/** `h:mm`/`h:mm:ss`, plus the meridiem part when the text carries one. */
function timePattern(text: string): string {
  const clock = TRAILING_CLOCK.exec(text);
  const seconds = clock?.[3] !== undefined && clock?.[3] !== '';
  return `h:mm${seconds ? ':ss' : ''}${clock?.[4] ? ' tt' : ''}`;
}

/**
 * The automatic-format pattern the trial caches for the committed `text`, or `undefined` when the
 * text carries no recognisable format (the trial then stores an empty `autoFormatter`). Only
 * called for a committed NON-formula value edit.
 */
export function autoFormatOfText(
  text: string,
  value: unknown,
): string | undefined {
  const typed = text.trim();
  if (!typed) return undefined;
  // Nothing parsed (the trial kept the text verbatim — e.g. the Italian `11/29/2026`): no cache.
  if (typeof value === 'string' && value === text) return undefined;
  if (PERCENT.test(typed)) {
    const digits = decimals(typed);
    return digits > 0 ? `0.${'0'.repeat(digits)}%` : '0%';
  }
  if (SCIENTIFIC.test(typed)) return '0.00E+00';
  const symbol = currencySymbol();
  if (typed.includes(symbol) && CURRENCY_TEST(typed, symbol)) {
    /* TASK 155 item 1 (`q-trial` `ec_2`/`ec_11`/`ec_27`): the cached pattern carries TWO decimal
     * places whenever the text carries any fraction (`$1,234.56` and `$0.5` both -> `$#,##0.00`),
     * and NONE when it is a whole amount (`$5` -> `$#,##0`, `($5)` shown for -5). */
    const cents = decimals(typed) > 0 ? '.00' : '';
    return `${symbol}#,##0${cents};[Red](${symbol}#,##0${cents})`;
  }
  if (isGrouped(typed)) return decimals(typed) > 0 ? '#,##0.00' : '#,##0';
  if (!(value instanceof Date)) return undefined;
  const datePattern =
    CultureManager.getCultureInfo(CultureManager.culture())?.DateTimeFormat
      ?.shortDatePattern ?? 'M/d/yyyy';
  const date = DATE_YMD.exec(typed) ?? DATE_DMY.exec(typed);
  if (date) {
    const hasTime =
      value.getHours() !== 0 ||
      value.getMinutes() !== 0 ||
      value.getSeconds() !== 0;
    // Measured: a typed date-time caches `M/d/yyyy h:mm` (the meridiem is dropped), while a
    // time-only text keeps it (`3:45 PM` → `h:mm tt`).
    return hasTime
      ? `${datePattern} ${timePattern(typed).replace(' tt', '')}`
      : datePattern;
  }
  if (CLOCK.test(typed)) return timePattern(typed);
  if (DATE_MD.test(typed)) return 'd-mmm';
  return undefined;
}
