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
/** Mutable regional data for formatting numbers, dates and text; fresh instances have independent settings. */
export class CultureInfo {
  /** Calendar names and date/time patterns; weekday arrays start on Sunday. */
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
   * Character-equivalence pairs stored as `"pair<->base"` strings.
   * @remarks Partial: metadata populated for ja-JP; not a general text-normalization service.
   */
  equalCharacters: string[] | undefined = undefined;
  /** @remarks Partial: optional writing-system hint, stored but not populated by built-in cultures. */
  fontScriptCode?: string;
  /** Trial runtime fields of every core culture instance (probe `culture8`). */
  instanceType = 'CultureInfo';
  TimelineDateOrder: number[] = [2, 3, 1];
  TimelineDateSuffix: Record<string, string> = { year: '', quarter: '', month: '', date: '' };
  id = -1;
  /** Maps local number-format identifiers to pattern strings. */
  LocalNumberFormat: Record<number, string> = {};
  /** Separators, currency symbol and other numeric formatting settings. */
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
  /** Regional paper-size identifier stored as culture metadata. */
  paperKind = 1;
  /** Named groups of regional format patterns. */
  predefinedFormats: Record<string, unknown> = {};
  /** Characters used as line-breaking hints in regional text settings. */
  TextFormat = { lineBreakingChar: [' ', '-'] };
  private cultureId = '';
  /** Built-in culture name; empty for a fresh custom instance. */
  name(): string {
    return this.cultureId;
  }
  _setName(name: string): void {
    this.cultureId = name;
  }
}
