import {
  DATE_TYPES,
  FRACTION_TYPES,
  NUMBER_CATEGORIES,
  SPECIAL_TYPES,
  TIME_TYPES,
} from './number-format-data.ts';

export const CATEGORIES = NUMBER_CATEGORIES;

/** Resource key for each internal (English, value-bearing) category name. */
export const CATEGORY_KEYS: Record<string, string> = {
  General: 'general',
  Number: 'number',
  Currency: 'currency',
  Accounting: 'accounting',
  Date: 'date',
  Time: 'time',
  Percentage: 'percentage',
  Fraction: 'fraction',
  Scientific: 'scientific',
  Text: 'text',
  Special: 'special',
  Custom: 'custom',
};

export const DESCRIPTIONS: Record<string, string> = {
  General: 'General format cells have no specific number format.',
  Number:
    'Number is used for general display of numbers. Currency and Accounting offer specialized formatting for monetary values.',
  Currency:
    'Currency formats are used for general monetary values. Use Accounting formats to align decimal points in a column.',
  Accounting:
    'Accounting formats line up the currency symbols and decimal points in a column.',
  Date: 'Date formats display date and time serial numbers as date values.',
  Time: 'Time formats display date and time serial numbers as date values.',
  Percentage:
    'Percentage formats multiply the cell value by 100 and display the result with a percent symbol.',
  Fraction: 'Fraction formats display a number as a fraction.',
  Scientific: 'Scientific formats display a number in exponential notation.',
  Text: 'Text format cells are treated as text even when a number is in the cell. The cell is displayed exactly as entered.',
  Special: 'Special formats are useful for tracking list and database values.',
  Custom:
    'Type the number format code, using one of the existing codes as a starting point.',
};

/* Number tab, positioned like the trial (dialog-px minus the (12,85) tab-content origin):
 * Category list left; Sample fieldset + a per-category editor on the right; the category
 * description under the list. Options: Decimal places spinner + "Use 1000 Separator(,)" +
 * a Negative numbers list (Number/Currency), Symbol combo (Currency/Accounting), Type list
 * + locale (location) combo (Date/Time/Special), Type list (Fraction) and the Custom
 * "Type:" list-editor with a Delete button. The Sample box formats the active cell's value
 * with the formatter the state stands for — the same codes numberFormatterFor() writes. */
export const TYPE_LISTS: Record<string, string[]> = {
  Date: DATE_TYPES,
  Time: TIME_TYPES,
  Fraction: FRACTION_TYPES,
  Special: SPECIAL_TYPES,
};
