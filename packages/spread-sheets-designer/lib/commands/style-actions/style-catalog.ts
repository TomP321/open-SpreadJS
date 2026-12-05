// Literal values describe the alignment enum codes used by the commands.
export const H = {
  left: 0,
  center: 1,
  right: 2,
  general: 3,
  top: 0,
  middle: 1,
  bottom: 2,
} as const;

// TASK 87: `text` is a resource placeholder (resolved at render time); `value`
// stays the real format code the selection logic and the sheet use.
export const formatList = [
  {
    text: '${res.ribbon.home.general}',
    value: 'General',
    iconClass: 'number-format-general',
  },
  {
    text: '${res.ribbon.home.number}',
    value: '0.00',
    iconClass: 'number-format-number',
  },
  // TASK 107 (measured cell by cell on the trial's Number combo gallery, `.probe/t107`): the trial
  // writes the Excel BUILT-IN codes with the culture tag — Currency `[$$-409]#,##0.00`, Accounting
  // the four-part ` _(` form, Long Date/Time carry `[$-409]`, and the gallery's Percentage is the
  // two-decimal `0.00%` (the Number group's % BUTTON is `0%`, which stays as it is).
  {
    text: '${res.ribbon.home.currency}',
    value: '[$$-409]#,##0.00',
    iconClass: 'number-format-currency',
  },
  {
    text: '${res.ribbon.home.accounting}',
    value:
      '_([$$-409]* #,##0.00_);_([$$-409]* (#,##0.00);_([$$-409]* "-"??_);_(@_)',
    iconClass: 'number-format-accounting',
  },
  {
    text: '${res.ribbon.home.shortDate}',
    value: 'm/d/yyyy',
    iconClass: 'number-format-shortdate',
  },
  {
    text: '${res.ribbon.home.longDate}',
    value: '[$-409]dddd, mmmm dd, yyyy',
    iconClass: 'number-format-longdate',
  },
  {
    text: '${res.ribbon.home.time}',
    value: '[$-409]h:mm:ss AM/PM',
    iconClass: 'number-format-time',
  },
  {
    text: '${res.ribbon.home.percentage}',
    value: '0.00%',
    iconClass: 'number-format-percentage',
  },
  {
    text: '${res.ribbon.home.fraction}',
    value: '# ?/?',
    iconClass: 'number-format-fraction',
  },
  {
    text: '${res.ribbon.home.scientific}',
    value: '0.00E+00',
    iconClass: 'number-format-scientific',
  },
  {
    text: '${res.ribbon.home.text}',
    value: '@',
    iconClass: 'number-format-text',
  },
];

export const fontFamilies = [
  'Arial',
  'Arial Black',
  'Calibri',
  'Cambria',
  'Candara',
  'Century',
  'Courier New',
  'Comic Sans MS',
  'Garamond',
  'Georgia',
  'Malgun Gothic',
  'Mangal',
  'Meiryo',
  'MS Gothic',
  'MS Mincho',
  'MS PGothic',
  'MS PMincho',
  'Tahoma',
  'Times',
  'Times New Roman',
  'Trebuchet MS',
  'Verdana',
  'Wingdings',
];

export const fontSizes = [
  8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 26, 28, 36, 48, 72,
];
