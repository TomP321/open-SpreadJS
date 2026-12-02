import { CultureManager } from './culture.js';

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
  new RegExp(`^\\(?${escape(symbol)}\\s?-?\\d+(?:[.,]\\d{3})*(?:[.,]\\d+)?\\)?$`).test(text);
const SCIENTIFIC = /^-?\d+(?:[.,]\d+)?[eE][+-]?\d+$/;
const CLOCK = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\m?\.?)?$/i;
const DATE_YMD = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/;
const DATE_DMY = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\m?\.?)?)?$/i;
const DATE_MD = /^(\d{1,2})[/.-](\d{1,2})$/;
const TRAILING_CLOCK = /(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]\.?\m?\.?)?$/i;

/** The culture's separators (the trial reads the typed text through the CURRENT culture). */
function separators(): { dec: string; grp: string } {
  const format = CultureManager.getCultureInfo(CultureManager.culture())?.NumberFormat as
    | { NumberDecimalSeparator?: string; NumberGroupSeparator?: string }
    | undefined;
  return { dec: format?.NumberDecimalSeparator ?? '.', grp: format?.NumberGroupSeparator ?? ',' };
}
const escape = (token: string): string => token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** `1,234` is a GROUPED integer under en-US and a decimal under it-it — the trial decides with the
 *  current culture's separators (battery `e-type-group-commit`, Windows: `1,234` → `#,##0`). */
function isGrouped(text: string): boolean {
  const { dec, grp } = separators();
  return new RegExp(`^-?\\d{1,3}(?:${escape(grp)}\\d{3})+(?:${escape(dec)}\\d+)?$`).test(text);
}

/** Decimal digits the typed text carries, counted after the culture's decimal separator. */
function decimals(text: string): number {
  const { dec } = separators();
  const clean = text.replace(/\s+$/, '').replace(/%$/, '');
  const at = clean.lastIndexOf(dec);
  if (at < 0) return 0;
  const digits = clean.slice(at + 1);
  return /^\d+$/.test(digits) ? digits.length : 0;
}

/** `h:mm`/`h:mm:ss`, plus the meridiem part when the text carries one. */
function timePattern(text: string): string {
  const clock = TRAILING_CLOCK.exec(text);
  const seconds = clock?.[3] !== undefined && clock?.[3] !== '';
  return `h:mm${seconds ? ':ss' : ''}${clock?.[4] ? ' tt' : ''}`;
}

/** The culture's currency symbol (en-US `$`); the trial only recognises ITS own symbol. */
function currencySymbol(): string {
  const format = CultureManager.getCultureInfo(CultureManager.culture())?.NumberFormat as { CurrencySymbol?: string } | undefined;
  return format?.CurrencySymbol ?? '$';
}

/**
 * The automatic-format pattern the trial caches for the committed `text`, or `undefined` when the
 * text carries no recognisable format (the trial then stores an empty `autoFormatter`). Only
 * called for a committed NON-formula value edit.
 */
export function autoFormatOfText(text: string, value: unknown): string | undefined {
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
  const datePattern = CultureManager.getCultureInfo(CultureManager.culture())?.DateTimeFormat?.shortDatePattern ?? 'M/d/yyyy';
  const date = DATE_YMD.exec(typed) ?? DATE_DMY.exec(typed);
  if (date) {
    const stamp = value as Date;
    const hasTime = stamp.getHours() !== 0 || stamp.getMinutes() !== 0 || stamp.getSeconds() !== 0;
    // Measured: a typed date-time caches `M/d/yyyy h:mm` (the meridiem is dropped), while a
    // time-only text keeps it (`3:45 PM` → `h:mm tt`).
    return hasTime ? `${datePattern} ${timePattern(typed).replace(' tt', '')}` : datePattern;
  }
  if (CLOCK.test(typed)) return timePattern(typed);
  if (DATE_MD.test(typed)) return 'd-mmm';
  return undefined;
}

/** The cached automatic format inside a stored cell style record (either spelling). */
export function autoFormatterCache(style: unknown): string | undefined {
  if (!style || typeof style !== 'object') return undefined;
  const cache = (style as { _autoFormatter?: { formatCached?: unknown }; autoFormatter?: { formatCached?: unknown } })._autoFormatter
    ?? (style as { autoFormatter?: { formatCached?: unknown } }).autoFormatter;
  return typeof cache?.formatCached === 'string' && cache.formatCached ? cache.formatCached : undefined;
}

/**
 * The cell's cached automatic number format (written by the edit-commit path in
 * `command-constants.ts`), read straight from the stored cell style: the trial keeps it out of
 * `getFormatter()`/`getActualStyle().formatter` and applies it only while producing the cell text.
 */
export function storedAutoFormatter(sheet: { cell(row: number, col: number, area?: number): { style?: unknown } | undefined }, row: number, col: number): string | undefined {
  if (row < 0 || col < 0) return undefined;
  return autoFormatterCache(sheet.cell(row, col)?.style);
}
