/** Symbol token written into Currency/Accounting formats, by Symbol combo index ('' = None).
 * These are the locale-tagged tokens the trial writes (probed .probe/t43/official-formatters.json:
 * $ English (United States) -> "[$$-409]"). */
export const CURRENCY_TOKEN: Record<number, string> = {
  0: '',
  1: '[$$-409]',
  2: '[$¥-411]',
  3: '[¥-804]',
  4: '[$₩-412]',
};

/** BCP-ish locale ids behind the locale (location) combo, index-aligned with LOCALE_ITEMS. */
export const LOCALE_ID = ['409', '411', '804', '412'];
