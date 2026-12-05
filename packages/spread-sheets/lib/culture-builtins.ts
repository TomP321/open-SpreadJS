import englishFormats from './en-us-formats.json';
import italianFormats from './it-it-formats.json';
import italianStrings from './it-it-strings.json';
import japaneseFormats from './ja-jp-formats.json';
import { CultureInfo } from './culture-info.ts';
import { CultureManager } from './culture-manager.ts';
import { instanceProperties } from './not-implemented.ts';

const english = new CultureInfo();
english.id = 1033;
english.displayName = 'English (United States)';
english.predefinedFormats = englishFormats;
english.NumberFormat.currencySymbol = '$';
Object.assign(english.DateTimeFormat, {
  shortDatePattern: 'M/d/yyyy',
  defaultDatePattern: 'M/d/yyyy H:mm:ss',
  shortTimePattern: 'h:mm tt',
  longTimePattern: 'h:mm:ss tt',
  longDatePattern: 'dddd, MMMM dd, yyyy',
  fullDateTimePattern: 'dddd, MMMM dd, yyyy h:mm:ss tt',
  yearMonthPattern: 'MMMM, yyyy',
});
english.instanceType = 'ENCulture'; // trial probe `culture8`: the core en-US culture reports this runtime tag
english._setName('en-US');
CultureManager.addCultureInfo('en-us', english);
// The trial core also ships ja-JP (probe `culture2/culture7`: `getCultureInfo`
// answers a culture with the ten `equalCharacters` pairs, kanji month/day
// names and the Japanese number symbols); its data fields were transcribed
// through the public API.
const japanese = new CultureInfo();
Object.assign(japanese, {
  id: japaneseFormats.id,
  displayName: japaneseFormats.displayName,
  paperKind: japaneseFormats.paperKind,
  equalCharacters: japaneseFormats.equalCharacters,
  TimelineDateOrder: japaneseFormats.TimelineDateOrder,
  TimelineDateSuffix: japaneseFormats.TimelineDateSuffix,
});
Object.assign(japanese.DateTimeFormat, japaneseFormats.DateTimeFormat);
Object.assign(japanese.NumberFormat, japaneseFormats.NumberFormat);
Object.assign(japanese.TextFormat, japaneseFormats.TextFormat);
Object.assign(japanese.LocalNumberFormat, japaneseFormats.LocalNumberFormat);
japanese.predefinedFormats = japaneseFormats.predefinedFormats;
japanese.instanceType = japaneseFormats.instanceType;
japanese.TimelineDateOrder = japaneseFormats.TimelineDateOrder;
japanese.TimelineDateSuffix = japaneseFormats.TimelineDateSuffix;
japanese._setName('ja-JP');
CultureManager.addCultureInfo('ja-jp', japanese);

// TASK 88: the built-in it-IT culture (the Italian counterpart of the trial core's
// ja-JP). The data fields are our own transcription of the public Italian regional
// conventions (decimal ',', thousands '.', dd/MM/yyyy patterns, Italian month/day
// names, empty AM/PM designators); no official Italian culture exists in the trial,
// so nothing here was sampled from a reference implementation. `listSeparator`
// follows the d.ts contract (the separator of formula arguments) and reports ';'.
// Formula parsing/display follows the ACTIVE calc language package (TASK 89), whose
// separators match this culture; the culture fields themselves drive number/date
// formatting and parsing (TASK 88/114).
// The language object is the core UI string table (see src/localization.ts).
const italian = new CultureInfo();
Object.assign(italian, {
  id: italianFormats.id,
  displayName: italianFormats.displayName,
  paperKind: italianFormats.paperKind,
});
Object.assign(italian.DateTimeFormat, italianFormats.DateTimeFormat);
Object.assign(italian.NumberFormat, italianFormats.NumberFormat);
Object.assign(italian.TextFormat, italianFormats.TextFormat);
Object.assign(italian.LocalNumberFormat, italianFormats.LocalNumberFormat);
italian.predefinedFormats = italianFormats.predefinedFormats;
italian.instanceType = italianFormats.instanceType;
italian._setName('it-IT');
CultureManager.addCultureInfo('it-it', italian, italianStrings);

// The culture data fields are stored on every CultureInfo instance by the
// constructors (the trial does the same — probes `culture:ctor-own`); these
// lazy prototype accessors give each declared member its own descriptor
// (TASK 105). `equalCharacters`/`fontScriptCode` keep the trial's unset value.
instanceProperties(
  CultureInfo,
  'DateTimeFormat',
  'displayName',
  'equalCharacters',
  'fontScriptCode',
  'id',
  'LocalNumberFormat',
  'NumberFormat',
  'paperKind',
  'predefinedFormats',
  'TextFormat',
);
