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
const days = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
/** Impostazioni locali modificabili per formattare numeri, date e testo; ogni nuova istanza ha impostazioni indipendenti. */
export class CultureInfo {
  /** Nomi del calendario e formati di data e ora; gli array dei giorni della settimana iniziano dalla domenica. */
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
   * Coppie di caratteri equivalenti, memorizzate come stringhe `"pair<->base"`.
   * @remarks Parziale: metadati valorizzati per ja-JP; non è un servizio di normalizzazione generica del testo.
   */
  equalCharacters: string[] | undefined = undefined;
  /** @remarks Parziale: indicazione opzionale del sistema di scrittura, memorizzata ma non valorizzata dalle culture predefinite. */
  fontScriptCode?: string;
  /** Trial runtime fields of every core culture instance (probe `culture8`). */
  instanceType = 'CultureInfo';
  TimelineDateOrder: number[] = [2, 3, 1];
  TimelineDateSuffix: Record<string, string> = {
    year: '',
    quarter: '',
    month: '',
    date: '',
  };
  id = -1;
  /** Associa gli identificativi locali dei formati numerici alle rispettive stringhe di formato. */
  LocalNumberFormat: Record<number, string> = {};
  /** Separatori, simbolo della valuta e altre impostazioni dei formati numerici. */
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
  /** Identificativo regionale del formato carta, memorizzato nei metadati della cultura. */
  paperKind = 1;
  /** Gruppi di formati regionali identificati per nome. */
  predefinedFormats: Record<string, unknown> = {};
  /** Caratteri usati come indicazioni per andare a capo nelle impostazioni locali del testo. */
  TextFormat = { lineBreakingChar: [' ', '-'] };
  private cultureId = '';
  /** Restituisce il nome della cultura predefinita; stringa vuota per una nuova istanza personalizzata. */
  name(): string {
    return this.cultureId;
  }
  _setName(name: string): void {
    this.cultureId = name;
  }
}
