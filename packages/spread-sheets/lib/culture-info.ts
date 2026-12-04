import type { NumberCulture, DateCulture } from './culture-types.ts';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  '',
];
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export class CultureInfo {
  DateTimeFormat: DateCulture = {
    abbreviatedDayNames: days.map((d) => d.slice(0, 3)),
    abbreviatedMonthNames: months.map((m) => m.slice(0, 3)),
    abbreviatedMonthGenitiveNames: months.map((m) => m.slice(0, 3)),
    dayNames: [...days],
    monthNames: [...months],
    monthGenitiveNames: [...months],
    amDesignator: 'AM',
    pmDesignator: 'PM',
    shortDatePattern: 'MM/dd/yyyy',
    shortTimePattern: 'HH:mm',
    longDatePattern: 'dddd, dd MMMM yyyy',
    longTimePattern: 'HH:mm:ss',
    fullDateTimePattern: 'dddd, dd MMMM yyyy HH:mm:ss',
    monthDayPattern: 'MMMM dd',
    yearMonthPattern: 'yyyy MMMM',
    defaultDatePattern: 'MM/dd/yyyy H:mm:ss',
  };
  displayName = '';
  /**
   * Pairs of characters the culture treats as equivalent (`"pair<->base"`
   * spelling). The trial's core cultures store the field on every instance;
   * only ja-JP populates it with the ten documented Japanese pairs (probe
   * `culture:ctor-own`/`culture:names`), all other cultures keep it unset.
   */
  equalCharacters: string[] | undefined = undefined;
  /** Writing-system hint (e.g. `'Hans'`); unset in the trial's built-in cultures. */
  fontScriptCode?: string;
  /** Trial runtime fields of every core culture instance (probe `culture8`). */
  instanceType = 'CultureInfo';
  TimelineDateOrder: number[] = [2, 3, 1];
  TimelineDateSuffix: Record<string, string> = { year: '', quarter: '', month: '', date: '' };
  id = -1;
  LocalNumberFormat: Record<number, string> = {};
  NumberFormat: NumberCulture = {
    currencyDecimalSeparator: '.',
    currencyGroupSeparator: ',',
    currencySymbol: '¤',
    numberDecimalSeparator: '.',
    numberGroupSeparator: ',',
    listSeparator: ',',
    arrayListSeparator: ',',
    arrayGroupSeparator: ';',
    dbNumber: {},
  };
  paperKind = 1;
  predefinedFormats: Record<string, unknown> = {};
  TextFormat = { lineBreakingChar: [' ', '-'] };
  private cultureId = '';
  name(): string {
    return this.cultureId;
  }
  _setName(name: string): void {
    this.cultureId = name;
  }
}
