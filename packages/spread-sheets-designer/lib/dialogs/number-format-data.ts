/* Format Cells > Number tab state model: the trial's category list, per-category option
 * tables (labels transcribed from the running trial UI) and the formatter the trial writes
 * for each combination. Shared by the dialog UI, the dialog loader (buildFormatData) and
 * the applyFormatCells command so all three agree on one mapping. */
export const NUMBER_CATEGORIES = [
  'General',
  'Number',
  'Currency',
  'Accounting',
  'Date',
  'Time',
  'Percentage',
  'Fraction',
  'Scientific',
  'Text',
  'Special',
  'Custom',
] as const; // Preserve the literal values for derived types and indexed lookups.

export const SYMBOL_ITEMS = [
  'None',
  '$ English (United States)',
  '¥ Japanese (Japan)',
  '¥ Chinese (China)',
  '₩ Korean (Korea)',
];

export const LOCALE_ITEMS = [
  'English (United States)',
  'Japanese (Japan)',
  'Chinese (China)',
  'Korean (Korea)',
];

export const DATE_TYPES = [
  '3/14/2001',
  'Wednesday, March 14, 2001',
  '3/14',
  '3/14/01',
  '03/14/01',
  '14-Mar',
  '14-Mar-01',
  'Mar-01',
  'March-01',
  'March 14, 2001',
  '3/14/01 1:30 PM',
  '3/14/01 13:30',
  'M',
  'M-01',
  '3/14/2001',
  '14-Mar-2001',
];

export const TIME_TYPES = [
  '1:30:00 PM',
  '13:30',
  '1:30 PM',
  '13:30:00',
  '1:30:00 PM',
  '30:00.0',
  '887149:30:00',
  '3/14/01 1:30 PM',
  '3/14/01 13:30',
];

export const FRACTION_TYPES = [
  'Up to one digit (1/4)',
  'Up to two digits (21/25)',
  'Up to three digits (312/943)',
  'As halves (1/2)',
  'As quarters (2/4)',
  'As eighths (4/8)',
  'As sixteenths (8/16)',
  'As tenths (3/10)',
  'As hundredths (30/100)',
];

export const SPECIAL_TYPES = [
  'Zip Code',
  'Zip Code + 4',
  'Phone Number',
  'Social Security Number',
];

/** The Custom category "Type:" list, in the order the trial shows it. */
export const CUSTOM_CODES = [
  'General',
  '0',
  '0.00',
  '#,##0',
  '#,##0.00',
  '#,##0;(#,##0)',
  '#,##0;[Red](#,##0)',
  '#,##0.00;(#,##0.00)',
  '#,##0.00;[Red](#,##0.00)',
  '[>=1000000]0,,"M";[>=1000]0,"K";0',
  '$#,##0;($#,##0)',
  '$#,##0;[Red]($#,##0)',
  '$#,##0.00;($#,##0.00)',
  '$#,##0.00;[Red]($#,##0.00)',
  '0%',
  '0.00%',
  '0.00E+00',
  '##0.0E+0',
  '# ?/?',
  '# ??/??',
  'm/d/yyyy',
  'd-mmm-yy',
  'd-mmm',
  'mmm-yy',
  'h:mm AM/PM',
  'h:mm:ss AM/PM',
  'hh:mm',
  'hh:mm:ss',
  'm/d/yyyy hh:mm',
  'mm:ss',
  'mm:ss.0',
  '@',
  '[h]:mm:ss',
  '$ #,##0;$ (#,##0);$ "-";@',
  '#,##0; (#,##0); "-";@',
  '$ #,##0.00;$ (#,##0.00);$ "-"??;@',
  '#,##0.00; (#,##0.00); "-"??;@',
  'hh:mm:ss',
  '00000',
  '# ???/???',
  '000-00-0000',
  'dddd, mmmm dd, yyyy',
  'm/d;@',
  '[<=9999999]###-####;(###) ###-####',
  '# ?/8',
];

/* Built-in codes behind each Type list, by option index (standard Excel codes; the trial's
 * Sample box renders these codes over the cell value). */
export const DATE_TYPE_FORMATS = [
  'm/d/yyyy',
  'dddd, mmmm d, yyyy',
  'm/d',
  'm/d/yy',
  'mm/dd/yy',
  'd-mmm',
  'd-mmm-yy',
  'mmm-yy',
  'mmmm-yy',
  'mmmm d, yyyy',
  'm/d/yy h:mm AM/PM',
  'm/d/yy hh:mm',
  'm',
  'm-yy',
  'm/d/yyyy',
  'd-mmm-yyyy',
];

export const TIME_TYPE_FORMATS = [
  'h:mm:ss AM/PM',
  'hh:mm',
  'h:mm AM/PM',
  'hh:mm:ss',
  'h:mm:ss AM/PM',
  'mm:ss.0',
  '[h]:mm:ss',
  'm/d/yy h:mm AM/PM',
  'm/d/yy hh:mm',
];

export const FRACTION_TYPE_FORMATS = [
  '# ?/?',
  '# ??/??',
  '# ???/???',
  '# ?/2',
  '# ?/4',
  '# ?/8',
  '# ?/16',
  '# ?/10',
  '# ?/100',
];

export const SPECIAL_TYPE_FORMATS = [
  '00000',
  '00000-0000',
  '[<=9999999]###-####;(###) ###-####',
  '000-00-0000',
];

/** TextDecorationType bits behind the Font tab's Underline combo items (None/Single/Double/
 * Single Accounting/Double Accounting), shared by dialog and writer. */
export const UNDERLINE_DECORATION = [0, 1, 8, 16, 32] as const; // Preserve the literal values for derived types and indexed lookups.

export interface NumberOptions {
  decimals?: number;
  separator?: boolean;
  negative?: number;
  symbol?: number;
  type?: number;
  locale?: number;
}
