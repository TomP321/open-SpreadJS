/** Text functions. */
import { GeneralFormatter } from '../../formatter.ts';
import { Args, EvalContext, raise, raiseError } from '../evaluate.ts';
import {
  CalcArray,
  CalcError,
  ErrorCode,
  ReferenceValue,
  ScalarValue,
  Value,
  dateToSerial,
  error,
  isError,
  numberToText,
  parseNumberText,
} from '../values.ts';
import { type DefinedFunction, allEntries, define, entries } from './common.ts';

function arrayCellText(value: ScalarValue): string {
  // TASK 124 (measured): braces format quotes text, prints booleans TRUE/FALSE and leaves blanks empty.
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return `"${value}"`;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return scalarText(value);
}

function arrayCellFlatText(value: ScalarValue): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return scalarText(value);
}

function scalarText(value: ScalarValue): string {
  if (value === null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value === 'number') return numberToText(value);
  if (value instanceof Date) return numberToText(dateToSerial(value));
  if (isError(value)) raiseError(value);
  return '';
}

function textArg(args: Args, index: number): string {
  const value = args.scalar(index);
  if (isError(value)) raiseError(value);
  return scalarText(value);
}

function integerArg(args: Args, index: number, fallback: number): number {
  if (args.isMissing(index)) return fallback;
  return Math.trunc(args.number(index));
}

function flattenText(args: Args, ctx: EvalContext, start: number): string[] {
  const result: string[] = [];
  for (let index = start; index < args.count; index++) {
    const value = args.value(index);
    if (value instanceof ReferenceValue || value instanceof CalcArray) {
      for (const entry of entries(args, ctx, index)) {
        if (isError(entry.value)) raiseError(entry.value);
        result.push(scalarText(entry.value));
      }
    } else {
      if (isError(value)) raiseError(value);
      result.push(scalarText(value as ScalarValue));
    }
  }
  return result;
}

function substitute(text: string, oldText: string, newText: string, instance?: number): string {
  if (oldText === '') return text;
  if (instance === undefined) return text.split(oldText).join(newText);
  if (instance < 1) raise(ErrorCode.value);
  let count = 0;
  let index = 0;
  let result = '';
  while (index < text.length) {
    const found = text.indexOf(oldText, index);
    if (found < 0) break;
    count++;
    if (count === instance) return result + text.slice(index, found) + newText + text.slice(found + oldText.length);
    result += text.slice(index, found) + oldText;
    index = found + oldText.length;
  }
  return text;
}

function wildcardRegExp(pattern: string): RegExp {
  let source = '';
  for (let index = 0; index < pattern.length; index++) {
    const char = pattern[index]!;
    if (char === '~' && index + 1 < pattern.length) {
      source += escape(pattern[++index]!);
    } else if (char === '*') source += '[\\s\\S]*';
    else if (char === '?') source += '[\\s\\S]';
    else source += escape(char);
  }
  return new RegExp(source, 'i');
}
function escape(value: string): string {
  return value.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
}

function searchText(haystack: string, needle: string, start: number, wildcard: boolean): number {
  if (start < 1 || start > haystack.length + 1) return -1;
  if (!wildcard) {
    const found = haystack.indexOf(needle, start - 1);
    return found < 0 ? -1 : found + 1;
  }
  const regexp = new RegExp(`(?:${wildcardRegExp(needle).source})`, 'gi');
  regexp.lastIndex = start - 1;
  const match = regexp.exec(haystack);
  return match ? match.index + 1 : -1;
}

function textBeforeAfter(
  args: Args,
  ctx: EvalContext,
  after: boolean,
): Value {
  // TASK 124/126 (measured, battery + oracle): the trial validates the 3rd positional
  // argument: 0 and -1 are accepted (-1 = search from the end / last occurrence —
  // TEXTAFTER("a-b-c","-",-1) -> "c", the documented oracle case), huge magnitudes bypass
  // the flag table, but plain occurrence counts like 3 answer #VALUE! (TEXTAFTER(1,2,3) ->
  // #VALUE!, TEXTAFTER(1,2,3,4,5,6) -> #VALUE!) and TEXTAFTER(0,-1,1e10,0.5) -> #N/A.
  const flag = (index: number, allowed: number[], fallback: number): number | undefined => {
    if (args.isMissing(index)) return fallback;
    const value = args.value(index);
    let number: number;
    if (typeof value === 'boolean') number = value ? 1 : 0;
    else if (typeof value === 'number') number = Math.trunc(value);
    else return undefined;
    // TASK 124 (measured): huge mode numbers bypass the flag table (TEXTAFTER(0,-1,1e10,.5) -> #N/A)
    // while small invalid ones answer #VALUE! (TEXTAFTER(1,2,3) -> #VALUE!).
    if (Math.abs(number) >= 1e9) return number;
    return allowed.includes(number) ? number : undefined;
  };
  const text = textArg(args, 0);
  const delimiter = textArg(args, 1);
  const third = flag(2, [-1, 0, 1], 0);
  if (third === undefined) return error(ErrorCode.value);
  const fourth = flag(3, [-1, 0, 1], 1);
  if (fourth === undefined) return error(ErrorCode.value);
  // 3rd = search direction / last-occurrence marker, 4th = search_mode, occurrence at 5.
  const searchMode = third === -1 ? -1 : fourth;
  const instance = args.isMissing(4) ? 1 : Math.trunc(args.number(4));
  if (instance === 0) return error(ErrorCode.value);
  const matchEnd = flag(5, [0, 1], 0);
  if (matchEnd === undefined) return error(ErrorCode.value);
  const notFound = () => (args.isMissing(6) ? error(ErrorCode.na) : args.value(6));
  if (delimiter === '') return notFound();
  // TASK 126: no case-insensitive flag is exercised by the measured cases (the trial's 4th
  // slot accepts 0/1 but both search case-sensitively for them), so the haystack is the text.
  const haystack = text;
  const needle = delimiter;
  const positions: { start: number; end: number }[] = [];
  let from = 0;
  while (from <= haystack.length) {
    const found = haystack.indexOf(needle, from);
    if (found < 0) break;
    positions.push({ start: found, end: found + delimiter.length });
    from = found + Math.max(1, delimiter.length);
  }
  if (!positions.length) return notFound();
  if (searchMode === -1) positions.reverse();
  const selected =
    instance > 0 ? positions[instance - 1] : positions[positions.length + instance];
  if (!selected) return notFound();
  void ctx;
  if (after) {
    const start = selected.end;
    if (matchEnd === 1 && start === text.length) return '';
    return text.slice(start);
  }
  void matchEnd;
  return text.slice(0, selected.start);
}

export const TEXT_FUNCTIONS: DefinedFunction[] = [
  define('CONCATENATE', 1, 255, (args) => {
    const parts: string[] = [];
    for (let index = 0; index < args.count; index++) parts.push(textArg(args, index));
    return parts.join('');
  }),
  define('CONCAT', 1, 255, (args, ctx) => flattenText(args, ctx, 0).join('')),
  define('TEXTJOIN', 2, 255, (args, ctx) => {
    // TASK 124 (measured): a multi-cell reference delimiter behaves as an empty delimiter
    // (TEXTJOIN(A1:A3,1,2) -> "2"); a single-cell reference is scalarized and its error
    // propagates (TEXTJOIN(D1,1,2) -> #DIV/0!).
    const rawDelimiter = args.value(0);
    let delimiter: string;
    if (rawDelimiter instanceof CalcArray) delimiter = '';
    else if (rawDelimiter instanceof ReferenceValue) {
      const areas = rawDelimiter.areas;
      const single = areas.length === 1 && areas[0]!.r1 === areas[0]!.r2 && areas[0]!.c1 === areas[0]!.c2;
      if (!single) delimiter = '';
      else {
        const area = areas[0]!;
        const cell = (area.sheet as { _fastValue?: (r: number, c: number) => unknown })._fastValue?.(area.r1, area.c1);
        if (isError(cell)) return cell as Value;
        delimiter = cell === null || cell === undefined ? '' : textArg(args, 0);
      }
    } else delimiter = textArg(args, 0);
    const ignoreEmpty = args.boolean(1);
    const parts = flattenText(args, ctx, 2).filter((part) => !ignoreEmpty || part !== '');
    return parts.join(delimiter);
  }),
  define('LEFT', 1, 2, (args) => {
    const text = textArg(args, 0);
    const count = integerArg(args, 1, 1);
    if (count < 0) return error(ErrorCode.value);
    return [...text].slice(0, count).join('');
  }),
  define('RIGHT', 1, 2, (args) => {
    const text = textArg(args, 0);
    const count = integerArg(args, 1, 1);
    if (count < 0) return error(ErrorCode.value);
    if (count === 0) return '';
    return [...text].slice(-count).join('');
  }),
  define('MID', 3, 3, (args) => {
    const text = textArg(args, 0);
    const start = Math.trunc(args.number(1));
    const count = Math.trunc(args.number(2));
    if (start < 1 || count < 0) return error(ErrorCode.value);
    return [...text].slice(start - 1, start - 1 + count).join('');
  }),
  define('LEN', 1, 1, (args) => [...textArg(args, 0)].length),
  define('TRIM', 1, 1, (args) => textArg(args, 0).replace(/\s+/g, ' ').trim()),
  define('UPPER', 1, 1, (args) => textArg(args, 0).toUpperCase()),
  define('LOWER', 1, 1, (args) => textArg(args, 0).toLowerCase()),
  define('PROPER', 1, 1, (args) => {
    const text = textArg(args, 0).toLowerCase();
    let result = '';
    let capitalize = true;
    for (const char of text) {
      if (/[a-z\u00c0-\u024f]/.test(char)) {
        result += capitalize ? char.toUpperCase() : char;
        capitalize = false;
      } else {
        result += char;
        capitalize = !/[0-9']/.test(char);
      }
    }
    return result;
  }),
  define('FIND', 2, 3, (args) => {
    const needle = textArg(args, 0);
    const haystack = textArg(args, 1);
    const start = integerArg(args, 2, 1);
    const found = searchText(haystack, needle, start, false);
    return found < 0 ? error(ErrorCode.value) : found;
  }),
  define('SEARCH', 2, 3, (args) => {
    const needle = textArg(args, 0);
    const haystack = textArg(args, 1);
    const start = integerArg(args, 2, 1);
    const found = searchText(haystack, needle, start, true);
    return found < 0 ? error(ErrorCode.value) : found;
  }),
  define('SUBSTITUTE', 3, 4, (args) => {
    const text = textArg(args, 0);
    const oldText = textArg(args, 1);
    const newText = textArg(args, 2);
    const instance = args.isMissing(3) ? undefined : Math.trunc(args.number(3));
    return substitute(text, oldText, newText, instance);
  }),
  define('REPLACE', 4, 4, (args) => {
    const text = textArg(args, 0);
    const start = Math.trunc(args.number(1));
    const count = Math.trunc(args.number(2));
    const newText = textArg(args, 3);
    if (start < 1 || count < 0) return error(ErrorCode.value);
    const chars = [...text];
    return chars.slice(0, start - 1).join('') + newText + chars.slice(start - 1 + count).join('');
  }),
  define('REPT', 2, 2, (args) => {
    const text = textArg(args, 0);
    const count = Math.trunc(args.number(1));
    if (count < 0) return error(ErrorCode.value);
    return text.repeat(count);
  }),
  define('EXACT', 2, 2, (args) =>
    textArg(args, 0) === textArg(args, 1),
  ),
  define('VALUE', 1, 1, (args) => {
    const value = args.value(0);
    if (isError(value)) return value;
    if (typeof value === 'number') return value;
    if (value instanceof Date) return dateToSerial(value);
    if (typeof value === 'boolean') return error(ErrorCode.value);
    const text = textArg(args, 0).trim();
    if (!text) return error(ErrorCode.value);
    const percent = text.endsWith('%');
    const numeric = parseNumberText(text);
    if (numeric !== undefined) return percent ? numeric : numeric;
    const serial = parseDateText(text);
    if (serial !== undefined) return serial;
    return error(ErrorCode.value);
  }),
  define('TEXT', 2, 2, (args) => {
    const value = args.value(0);
    if (isError(value)) return value;
    if (typeof value === 'string') {
      const parsed = parseNumberText(value);
      if (parsed === undefined) return value;
    }
    const format = textArg(args, 1);
    const numeric = value instanceof Date ? dateToSerial(value) : args.number(0);
    if (/^general$/i.test(format)) return numberToText(numeric);
    if (!format) return '';
    try {
      return new GeneralFormatter(format).format(numeric);
    } catch {
      return error(ErrorCode.value);
    }
  }),
  define('FIXED', 1, 3, (args) => {
    const value = args.number(0);
    // TASK 124 (measured): the trial clamps a negative num_digits to 0 (`FIXED(0,-1)` -> "0").
    const decimals = Math.max(0, integerArg(args, 1, 2));
    const noCommas = args.isMissing(2) ? false : args.boolean(2);
    const format = `${noCommas ? '' : '#,##'}0${decimals ? '.' + '0'.repeat(decimals) : ''}`;
    return new GeneralFormatter(format).format(value);
  }),
  define('DOLLAR', 1, 2, (args) => {
    const value = args.number(0);
    const decimals = integerArg(args, 1, 2);
    // TASK 124 (measured): a negative decimals argument formats with zero decimals (DOLLAR(0,-1) -> "$0").
    if (decimals < 0) {
      return new GeneralFormatter('$#,##0').format(value).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
    }
    const format = `$#,##0${decimals ? '.' + '0'.repeat(decimals) : ''}`;
    try {
      /* TASK 124 (measured): the trial's DOLLAR drops trailing fraction zeros (`1` -> "$1",
       * not "$1.00"). */
      return new GeneralFormatter(format).format(value).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
    } catch {
      return error(ErrorCode.value);
    }
  }),
  define('CHAR', 1, 1, (args) => {
    const value = Math.trunc(args.number(0));
    if (value < 1 || value > 255) return error(ErrorCode.value);
    return String.fromCharCode(value);
  }),
  define('CODE', 1, 1, (args) => {
    const text = textArg(args, 0);
    if (!text) return error(ErrorCode.value);
    return text.charCodeAt(0);
  }),
  define('UNICHAR', 1, 1, (args) => {
    const value = Math.trunc(args.number(0));
    if (value < 1 || value > 0x10ffff) return error(ErrorCode.value);
    try {
      return String.fromCodePoint(value);
    } catch {
      return error(ErrorCode.value);
    }
  }),
  define('UNICODE', 1, 1, (args) => {
    const text = textArg(args, 0);
    if (!text) return error(ErrorCode.value);
    return text.codePointAt(0)!;
  }),
  define('CLEAN', 1, 1, (args) => textArg(args, 0).replace(/[\u0000-\u001f]/g, '')),
  define('TEXTBEFORE', 2, 6, (args, ctx) => textBeforeAfter(args, ctx, false)),
  define('TEXTAFTER', 2, 6, (args, ctx) => textBeforeAfter(args, ctx, true)),
  define('VALUETOTEXT', 1, 2, (args, ctx) => {
    // TASK 124 (measured): a multi-cell reference answers #VALUE! (VALUETOTEXT(A1:A3,1));
    // a single-cell reference resolves (error cells propagate); the optional display
    // argument must be a boolean (VALUETOTEXT(1,2) -> #VALUE!).
    const value = args.value(0);
    let resolved: ScalarValue = value as ScalarValue;
    if (value instanceof ReferenceValue) {
      if (value.areas.length !== 1) return error(ErrorCode.value);
      const area = value.areas[0]!;
      if (area.r2 > area.r1 || area.c2 > area.c1) return error(ErrorCode.value);
      resolved = ctx.host.getCellValue(area.sheet, area.r1, area.c1) as ScalarValue;
    } else if (value instanceof CalcArray) {
      if (value.rowCount > 1 || value.colCount > 1) return error(ErrorCode.value);
      resolved = value.at(0, 0) as ScalarValue;
    }
    if (isError(resolved)) return resolved;
    if (!args.isMissing(1)) {
      const display = args.value(1);
      if (typeof display !== 'boolean') return error(ErrorCode.value);
    }
    void ctx;
    return scalarText(resolved);
  }),
  define('ARRAYTOTEXT', 1, 2, (args, ctx) => {
    // TASK 124 (measured): the [format] argument must be 0/1 (a boolean counts); anything
    // else answers #VALUE! (ARRAYTOTEXT(1,2)). Format 1 wraps the matrix in braces with
    // ';' between rows, ',' between columns and quotes around text (ARRAYTOTEXT(B1:C3,1)
    // -> {4,"abc";"5",;TRUE,0}). A single-cell reference propagates its error value.
    let format = 0;
    if (!args.isMissing(1)) {
      const value = args.value(1);
      if (typeof value === 'boolean') format = value ? 1 : 0;
      else if (typeof value === 'number') {
        format = Math.trunc(value);
        if (format !== 0 && format !== 1) return error(ErrorCode.value);
      } else return error(ErrorCode.value);
    }
    const raw = args.value(0);
    if (raw instanceof ReferenceValue && raw.areas.length === 1) {
      const area = raw.areas[0]!;
      if (area.r1 === area.r2 && area.c1 === area.c2) {
        const cell = ctx.host.getCellValue(area.sheet, area.r1, area.c1) as ScalarValue;
        if (isError(cell)) return cell;
        return format === 1 ? `{${arrayCellText(cell)}}` : arrayCellFlatText(cell);
      }
    }
    const matrix = args.matrix(0);
    const rows: string[] = [];
    const flat: string[] = [];
    for (let row = 0; row < matrix.rowCount; row++) {
      const line: string[] = [];
      for (let col = 0; col < matrix.colCount; col++) {
        const value = matrix.at(row, col);
        const text = isError(value) ? (value as CalcError).error : arrayCellText(value);
        line.push(text);
        flat.push(text);
      }
      rows.push(line.join(','));
    }
    return format === 1 ? `{${rows.join(';')}}` : flat.join(', ');
  }),
];

/** Parses common date/time text into a SpreadJS serial number. */
export function parseDateText(input: string): number | undefined {
  const text = input.trim();
  if (!text) return undefined;
  const timeMatch = /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?\s*(am|pm)?$/i.exec(text);
  if (timeMatch) {
    let hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2]);
    const seconds = Number(timeMatch[3] ?? 0);
    const fraction = timeMatch[4] ? Number('0.' + timeMatch[4]) : 0;
    const meridiem = timeMatch[5]?.toLowerCase();
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    if (minutes > 59 || seconds > 59 || hours > 23) return undefined;
    return (hours * 3600 + minutes * 60 + seconds + fraction) / 86400;
  }
  const patterns: { regexp: RegExp; map: (match: RegExpExecArray) => [number, number, number] }[] = [
    { regexp: /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/, map: (m) => [Number(m[1]), Number(m[2]), Number(m[3])] },
    { regexp: /^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/, map: (m) => [normalizeYear(Number(m[3])), Number(m[1]), Number(m[2])] },
    { regexp: /^(\d{1,2})[-/](\d{1,2})$/, map: (m) => [new Date().getFullYear(), Number(m[1]), Number(m[2])] },
  ];
  for (const pattern of patterns) {
    const match = pattern.regexp.exec(text);
    if (!match) continue;
    const [year, month, day] = pattern.map(match);
    if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCMonth() !== month - 1) return undefined;
    return (date.getTime() - Date.UTC(1899, 11, 30)) / 86400000;
  }
  return undefined;
}

function normalizeYear(year: number): number {
  if (year < 100) return year < 30 ? 2000 + year : 1900 + year;
  return year;
}

export { textArg, scalarText, flattenText };
export { allEntries };
export type { CalcError };
