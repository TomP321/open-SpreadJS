/* Texts of the Mask tab reference tables, transcribed from the running reference UI. */
export const MASK_KEYWORDS: readonly (readonly [string, string])[] = [
  ['a', 'Represents an alphabet'],
  ['>', 'Represents an uppercase alphabet'],
  ['<', 'Represents a lowercase alphabet'],
  ['0', 'Represents a number'],
  ['()', 'Indicates that any one of the strings in () will match'],
  ['|', 'Used within () and acts as a delimiter between strings'],
  ['[]', 'For combine the keywords and literals as a whole'],
  ['\\', 'Represents the escape character'],
  ['#', 'Represents any character'],
  ['{n}', 'Represents n repeats'],
  ['{n,m}', 'Represents from n to m repeats'],
  ['{,m}', 'Represents up to m repeats'],
  ['{n,}', 'Represents at least n repeats'],
  ['y', 'Represents the year'],
  ['M', 'Represents the month'],
  ['d', 'Represents the day'],
  ['H', 'Represents the 24 hour'],
  ['h', 'Represents the hour'],
  ['m', 'Represents the minute'],
  ['s', 'Represents the second'],
  ['t', 'Represents the hour format'],
];

/** Example rows: resource key under `res.maskExamples`, English name, pattern text. */
export const MASK_EXAMPLES: readonly (readonly [string, string, string])[] = [
  ['email', 'Email', '[a0._\\-]{1,}@[a0._\\-]{1,}.(com|cn|gov|edu)'],
  ['decimal', 'Decimal', '[\\-]{0,1}0{0,}[.]{0,1}0{0,}'],
  ['idCard', 'Id Card', '000-00-0000'],
  ['date', 'Date', 'yyyy-MM-dd'],
  ['time', 'Time', 'hh:mm:ss tt'],
  ['phone', 'Phone', '1 \\(0{3}\\) 0{3}-0{4}'],
];
