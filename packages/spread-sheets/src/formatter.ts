import * as SSF from 'ssf';
import { getActiveCalcLanguagePackage } from './calc/language-packages.js';
import { CultureInfo, CultureManager } from './culture.js';
import { instanceProperties, ownMembers } from './not-implemented.js';

/** TASK 128 (trial-probed `VERO`/`FALSO` under the active `it` calc language package,
 *  `.probe/t128-probe3.json`): a boolean cell's text follows the language package's
 *  `trueValue`/`falseValue`; without a package it is `TRUE`/`FALSE`. */
export function booleanText(value: boolean): string {
  const pkg = getActiveCalcLanguagePackage();
  return (value ? pkg?.trueValue : pkg?.falseValue) ?? (value ? 'TRUE' : 'FALSE');
}

const DAY = 86400000;
/**
 * Date <-> serial conversion matching the official engine exactly (TASK 115 probe on the
 * live trial, 2026-11-25): the epoch is `1899-12-30` for EVERY serial — the 1900
 * leap-year fiction is NOT special-cased. Probed pairs (serial -> local date, and the
 * trial's export of a Date -> serial): 0.5 -> 30/12/1899 12:00; 1 -> 31/12/1899;
 * 2 -> 01/01/1900; 59 -> 27/02/1900; 60 -> 28/02/1900; 61 -> 01/03/1900;
 * Date(1900,0,1) -> 2; Date(1900,1,28) -> 60; Date(2024,2,5,14,30) -> 45356.6041666.
 * The arithmetic runs over UTC calendar fields (no DST drift), then maps the fields to
 * local time — like the trial.
 */
export function dateToSerial(date: Date): number {
  const ms = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
  return (ms - Date.UTC(1899, 11, 30)) / DAY;
}
export function serialToDate(serial: number): Date {
  const date = new Date(Date.UTC(1899, 11, 30) + serial * DAY);
  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    date.getUTCMilliseconds(),
  );
}
/**
 * TASK 124 (measured on the paired official page): the trial renders date serials with the
 * plain 1899-12-30 epoch, while the bundled `ssf` engine assumes the fictional Excel 1900
 * calendar. Feeding `ssf` a serial one lower for serials < 61 reproduces the trial for every
 * date before 1900-03-01 (serial 0 -> 12/30/1899, 1 -> 12/31/1899, 60 -> 2/28/1900).
 * Time-only codes ([h]:mm:ss, mm:ss.0, …) never get the shift: the shift belongs to the
 * date epoch, and shifting a pure time serial would wrap it negative (TASK 126 fix of the
 * TASK 124 helper — measured: `hh:mm:ss` on 0.5 -> `12:00:00`, `[h]:mm:ss` on 1.5 -> `36:00:00`).
 */
export function dateSerialForSSF(serial: number, formatCode?: string): number {
  if (formatCode !== undefined && !hasDateToken(formatCode)) return serial;
  return serial < 61 ? serial - 1 : serial;
}
/** `true` when a format section carries a year/day date token (quote/bracket aware). */
function hasDateToken(section: string): boolean {
  let quoted = false,
    escaped = false,
    bracket = false;
  for (const char of section) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (char === '\\') escaped = true;
    else if (char === '"') quoted = !quoted;
    else if (char === '[') bracket = true;
    else if (char === ']') bracket = false;
    else if (!quoted && !bracket && (char === 'd' || char === 'D' || char === 'y' || char === 'Y')) return true;
  }
  return false;
}
export function splitSections(format: string): string[] {
  const result: string[] = [];
  let text = '',
    quoted = false,
    escaped = false;
  for (const char of format) {
    if (char === ';' && !quoted && !escaped) {
      result.push(text);
      text = '';
    } else text += char;
    if (char === '"' && !escaped) quoted = !quoted;
    escaped = char === '\\' && !escaped;
  }
  result.push(text);
  return result;
}
/**
 * TASK 115: rewrite a numeric section into an equivalent SSF-parsable code that reproduces
 * the official engine's parsing of `.`/`,` combinations found in Italian Windows files.
 * Measured on the live trial (`.probe/t115` dumps, 2026-11-25), value -> text:
 *  - `€ #.##0,00`: a comma inside the DECIMAL part drops out, every remaining digit
 *    placeholder keeps its slot, and the shown decimal length is
 *    `min(slots, significantDigits + requiredZeros)`: 1234 -> "1234.000", 1234.5 ->
 *    "1234.5000", 1234.56 -> "1234.56000", 1234.567 -> "1234.56700", 1234.5678 ->
 *    "1234.56780" (capped at the 5 slots);
 *  - `0,00` / `##0,00` (comma, NO dot): the placeholders after the comma merge into the
 *    INTEGER template — required digits = all `0`s, thousands grouped: 1234.5 -> "1,235",
 *    0.5 -> "001", 1234567.891 -> "1,234,568";
 *  - a non-canonical grouping group (`#,###0.00`) still groups normally -> "1,234.50".
 * Sections the rules do not cover (percent/`?`/exponent hybrids) pass through untouched.
 */
export function officialNumberSection(section: string, absValue: number): string {
  // A locale tag without a language (`[$-410]`) is IGNORED by the trial (no separator or
  // currency change); SSF would render its currency part, so strip it before SSF.
  if (/\[\$-[0-9a-fA-F]+\]/.test(section)) section = section.replace(/\[\$-[0-9a-fA-F]+\]/g, '');
  // Tokenize the section into literal runs and placeholder/comma/dot singletons.
  type Tok = { k: 'lit' | 'dig' | 'comma' | 'dot'; s: string; d?: '#' | '0'; at: number };
  const toks: Tok[] = [];
  let lit = '';
  let litStart = 0;
  const flush = () => {
    if (lit) {
      toks.push({ k: 'lit', s: lit, at: litStart });
      lit = '';
    }
  };
  for (let i = 0; i < section.length; i++) {
    const ch = section[i];
    if (ch === '"') {
      if (!lit) litStart = i;
      let k = i + 1;
      while (k < section.length) {
        if (section[k] === '"' && section[k + 1] === '"') {
          k += 2;
          continue;
        }
        if (section[k] === '"') break;
        k++;
      }
      lit += section.slice(i, Math.min(k + 1, section.length));
      i = k;
      continue;
    }
    if (ch === '\\') {
      if (!lit) litStart = i;
      lit += section.slice(i, i + 2);
      i++;
      continue;
    }
    if (ch === '[') {
      const end = section.indexOf(']', i);
      if (end >= 0) {
        if (!lit) litStart = i;
        lit += section.slice(i, end + 1);
        i = end;
        continue;
      }
    }
    if (ch === '_') {
      if (!lit) litStart = i;
      lit += section.slice(i, i + 2);
      i++;
      continue;
    }
    if (ch === '.') {
      flush();
      toks.push({ k: 'dot', s: '.', at: i });
      continue;
    }
    if (ch === ',') {
      flush();
      toks.push({ k: 'comma', s: ',', at: i });
      continue;
    }
    if (ch === '#' || ch === '0') {
      flush();
      toks.push({ k: 'dig', s: ch, d: ch, at: i });
      continue;
    }
    if (!lit) litStart = i;
    lit += ch;
  }
  flush();
  const dot = toks.findIndex((t) => t.k === 'dot');
  const firstDig = toks.findIndex((t) => t.k === 'dig');
  const lastDig = toks.length - 1 - [...toks].reverse().findIndex((t) => t.k === 'dig');
  if (firstDig < 0) return section;
  const commas = toks.filter((t) => t.k === 'comma');
  if (commas.length === 0 && dot < 0) return section;
  if (commas.length === 0) return section; // dot without commas: SSF parses this canonically
  // A comma trailing all placeholders is the K/M scaling modifier (`#,##0,`, `0.0,,`) —
  // untouched (both engines scale it).
  if (toks[toks.length - 1]?.k === 'comma') return section;
  // Hybrids we do not touch: percent scaling, `?` slots (accounting TEXT sections),
  // scientific `E+` codes — the official quirks there are not locale-relevant.
  const bare = section.replace(/"[^"]*"|\\.|\[[^\]]*\]|_.|\*[^\s]?|_?[*?]/g, '');
  if (/%|[eE][+-]/.test(bare)) return section;

  const manualRender = (intReq: number, grouped: boolean, decLen: number): string => {
    const fixed = Math.abs(absValue).toFixed(decLen);
    const [intStr, decStr = ''] = fixed.split('.');
    let intOut = intStr.length < intReq ? intStr.padStart(intReq, '0') : intStr;
    if (grouped) intOut = intOut.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return intOut + (decLen > 0 ? '.' + decStr : '');
  };
  const asLiteral = (text: string) => '"' + text.replace(/"/g, '""') + '"';
  const lits = (from: number, to: number) => toks.slice(from, to).filter((t) => t.k === 'lit').map((t) => t.s).join('');

  if (dot < 0) {
    // Comma-only section: the trial merges ALL placeholders into one grouped integer
    // template — but only when nothing but placeholders and commas sits between the
    // first and the last placeholder. With a literal between them (e.g. `# "txt.",##0`)
    // both engines agree the literal splits the pattern, and SSF already matches there.
    const middle = toks.slice(firstDig, lastDig + 1);
    if (middle.some((t) => t.k === 'lit')) return section;
    const all = middle.filter((t) => t.k === 'dig');
    const required = all.filter((t) => t.d === '0').length;
    return asLiteral(lits(0, firstDig) + manualRender(required, true, 0) + lits(lastDig + 1, toks.length));
  }

  // --- Section with a decimal point ---
  const decDigits = toks.slice(dot + 1).filter((t) => t.k === 'dig');
  if (decDigits.length === 0) return section; // comma only in the integer part: SSF handles it
  const S = decDigits.length;
  const R = decDigits.filter((t) => t.d === '0').length;
  const frac = Math.abs(absValue).toFixed(Math.min(S, 20)).split('.')[1] ?? '';
  const sig = frac.replace(/0+$/, '').length;
  const L = Math.min(S, sig + R);
  const dotTok = toks[dot];
  // Is the integer grouping canonical for SSF (exactly three placeholders after each comma)?
  const intToks = toks.slice(0, dot);
  const intCommas = intToks.filter((t) => t.k === 'comma');
  let groupsValid = intCommas.length === 0;
  if (intCommas.length) {
    let run = 0;
    let seen = false;
    groupsValid = true;
    for (const t of intToks) {
      if (t.k === 'dig') run++;
      else if (t.k === 'comma') {
        if (seen && run !== 3) groupsValid = false;
        seen = true;
        run = 0;
      }
    }
    if (seen && run !== 3) groupsValid = false;
  }
  const commaInDec = toks.slice(dot + 1).some((t) => t.k === 'comma');
  const decCanonical = !commaInDec && (R === S || L !== S); // '#' decimals are fine for SSF as written
  if (groupsValid && decCanonical) return section;
  if (groupsValid) {
    // only the decimal run needs the official rewrite
    const tailLits = toks.slice(dot + 1).filter((t) => t.k === 'lit').map((t) => t.s).join('');
    return section.slice(0, dotTok.at + 1) + '0'.repeat(L) + tailLits;
  }
  // Broken integer grouping: render the whole number manually, keep surrounding literals.
  const req = intToks.filter((t) => t.k === 'dig' && t.d === '0').length;
  return asLiteral(lits(0, firstDig) + manualRender(req, true, L) + lits(lastDig + 1, toks.length));
}

/**
 * TASK 116 (Italian user): a culture whose number separators are swapped ("." groups,
 * "," is the decimal point — it-IT) also *writes* its format codes that way
 * ("#.##0,00", "0,00%", "#.###0,00"). Read the core of every numeric section with the
 * culture's own punctuation: the last separator is the decimal point, the ones before it
 * group the integer part, and the section is re-emitted in the canonical punctuation the
 * SSF engine expects. A pattern already in canonical shape ("#,##0.00") is unchanged, so
 * formats stored by the dialog never ping-pong.
 */
function cultureLocalFormat(format: string, culture: CultureInfo): string {
  const nf = culture.NumberFormat;
  const group = nf?.numberGroupSeparator ?? ',';
  const decimal = nf?.numberDecimalSeparator ?? '.';
  if (group === ',' && decimal === '.') return format;
  return splitSections(format)
    .map((section) => {
      const core = digitCore(section);
      if (!core || canonicalCore(core.text)) return section;
      const swapped = swappedCore(core.text);
      if (!swapped) return section;
      const canonical = `${swapped.groups.join(',')}.${swapped.decimals}`;
      return section.slice(0, core.index) + canonical + section.slice(core.index + core.text.length);
    })
    .join(';');
}

/** Canonical (en-US) punctuation: one decimal point, and a ',' only as a three-placeholder group. */
function canonicalCore(core: string): boolean {
  const point = core.indexOf('.');
  const intPart = point < 0 ? core : core.slice(0, point);
  const decimals = point < 0 ? '' : core.slice(point + 1);
  if (decimals.includes(',') || decimals.includes('.')) return false;
  if (!intPart.includes(',')) return true;
  const groups = intPart.split(',');
  if (!/^[0#?]+$/.test(groups[0] ?? '')) return false;
  return groups.slice(1).every((g) => g.length === 3 && /^[0#?]+$/.test(g));
}

/** The same core read with swapped punctuation: every '.' groups (three placeholders), the
 * last separator is the decimal point. */
function swappedCore(core: string): { groups: string[]; decimals: string } | null {
  const positions: number[] = [];
  for (let i = 0; i < core.length; i++) if (core[i] === '.' || core[i] === ',') positions.push(i);
  if (!positions.length) return null;
  const last = positions[positions.length - 1];
  const head = core.slice(0, last);
  const decimals = core.slice(last + 1);
  if (!decimals || !/^[0#?]+$/.test(decimals)) return null;
  const groups = head.split(/[.,]/);
  if (!groups.length || !/^[0#?]+$/.test(groups[0])) return null;
  if (groups.slice(1).some((g) => !g.length || !/^[0#?]+$/.test(g))) return null;
  return { groups, decimals };
}


/** The first run of digit placeholders (and the punctuation between them) in a section. */
function digitCore(section: string): { index: number; text: string } | null {
  const start = section.search(/[0#?]/);
  if (start < 0) return null;
  let end = start;
  while (end < section.length && /[0#?.,]/.test(section[end])) end++;
  return { index: start, text: section.slice(start, end) };
}

/**
 * TASK 116 (measured on the trial, `#]##0[00`-style probes included): the trial accepts group
 * placeholders that the SSF engine rejects — `0,00` (1 234.5 -> "1,235"), `0,000` (1.2345 ->
 * "0,001"), `#,##` ("1,235"), `#,##0,00` ("1,235"), `0,00%` (0.1899 -> "019%"),
 * `0,00.00` ("1,234.50"). Its rule: every digit placeholder of the integer part counts, a `0`
 * forces a leading zero, groups separate every three digits, and the fractional part keeps its
 * own `0` placeholders (a comma inside it counts as extra decimal places). Used only as a
 * fallback when SSF rejects the section, so SSF-shaped formats are untouched.
 */
function looseNumberText(section: string, value: number): string | null {
  const core = digitCore(section);
  if (!core) return null;
  const text = core.text;
  const point = text.indexOf('.');
  const intPart = point < 0 ? text : text.slice(0, point);
  const decPart = point < 0 ? '' : text.slice(point + 1).replace(/[.,]/g, '');
  if (!intPart.includes(',') && !intPart.includes('.')) return null;
  const minInt = (intPart.match(/0/g) ?? []).length;
  const grouped = intPart.includes(',') || intPart.includes('.');
  const decimals = (decPart.match(/0/g) ?? []).length;
  const percent = /%/.test(section.slice(core.index + text.length)) || /%/.test(text);
  const scaled = Math.abs(value) * (percent ? 100 : 1);
  const fixed = scaled.toFixed(decimals);
  const [int0, frac] = fixed.split('.');
  let int = int0;
  if (minInt > int.length) int = int.padStart(minInt, '0');
  if (grouped) int = int.replace(/\B(?=(\d{3})+(?!\B))/g, ',');
  const tail = section.slice(core.index + text.length);
  return section.slice(0, core.index) + int + (decimals ? '.' + frac : '') + tail;
}

/** One dev warning per unparsable pattern (a broken code must not spam every repaint). */
const warnedFormats = new Set<string>();
function warnUnparsable(format: string): void {
  if (warnedFormats.has(format)) return;
  warnedFormats.add(format);
  console.warn(`OpenSheets: NotImplemented: GeneralFormatter format ${format} — the value is shown the General way.`);
}

function matchesCondition(value: number, op: string, rhs: number): boolean {
  switch (op) {
    case '<':
      return value < rhs;
    case '>':
      return value > rhs;
    case '<=':
      return value <= rhs;
    case '>=':
      return value >= rhs;
    case '=':
      return value === rhs;
    case '<>':
      return value !== rhs;
    default:
      return false;
  }
}
function sectionFor(format: string, value: unknown): string {
  const sections = splitSections(format);
  if (typeof value === 'string') return sections[3] ?? (sections.length === 1 ? sections[0] : '@');
  const num = value instanceof Date ? dateToSerial(value) : Number(value);
  if (sections.slice(0, 2).some((s) => /\[(?:[<>]=?|=|<>)/.test(s))) {
    for (const section of sections.slice(0, 3)) {
      const condition = section.match(/\[(<=|>=|<>|<|>|=)(-?[\d.]+)\]/);
      if (!condition || matchesCondition(num, condition[1], Number(condition[2]))) return section;
    }
    return '';
  }
  return sections[num < 0 ? Math.min(1, sections.length - 1) : num === 0 && sections.length > 2 ? 2 : 0];
}
const colors = /\[(Black|Blue|Cyan|Green|Magenta|Red|White|Yellow|Color\d+)\]/i;
export interface FormattedData {
  conditionalForeColor?: string;
  value?: string;
  content?: { type: string; value: string }[];
  [key: string]: unknown;
}
/**
 * Formats a cell value with the cell's formatter: a general formatter, an
 * application formatter built on `FormatterBase`, or the format string stored on
 * the style. A `FormatterBase` subclass answers whatever its `format` override
 * answers, exactly like the trial: assigning a custom formatter to a cell makes
 * `getText` and the rendered text go through that object.
 */
export function applyFormatter(formatter: unknown, value: unknown, data?: FormattedData): string {
  if (formatter instanceof GeneralFormatter) return formatter.format(value, data);
  if (formatter instanceof FormatterBase) return String(formatter.format(value, data ?? {}) ?? '');
  return new GeneralFormatter(typeof formatter === 'string' ? formatter : 'General').format(value, data);
}
/** Reads edited text back with the cell's formatter. */
export function parseWithFormatter(formatter: unknown, text: string, fromSetText = false): unknown {
  if (formatter instanceof GeneralFormatter) return formatter.parse(text, fromSetText);
  if (formatter instanceof FormatterBase) return formatter.parse(text);
  return new GeneralFormatter(typeof formatter === 'string' ? formatter : 'General').parse(text, fromSetText);
}
/** Instance surface of `GC.Spread.Formatter.FormatterBase`. */
export interface FormatterBase {
  /** Format string this formatter was built with. */
  formatCached: string | undefined;
  /** Culture name this formatter localises numbers and dates with. */
  cultureName: string | undefined;
  /** Type name used when the formatter is serialised; the base answers `''`. */
  typeName: string;
  /** Reads the stored pattern; the reference ignores a value passed here and answers `undefined` when unset. */
  formatString(): string | undefined;
  formatString(value: string): string | undefined;
  /** Hook for subclasses: the reference base formats nothing and answers `null`. */
  format(obj: unknown, options?: Record<string, unknown>): string | null;
  /** Hook for subclasses: the reference base parses nothing and answers `null`. */
  parse(text: string): unknown;
  /** Serialises the formatter's own data fields. */
  toJSON(): Record<string, unknown>;
  /** Copies the fields of a serialised formatter onto this instance. */
  fromJSON(settings: Record<string, unknown> | undefined): void;
}
/**
 * `FormatterBase` is callable as well as constructible, because the documented
 * subclass pattern is `function MyFormatter(format, culture) { FormatterBase.apply(this, arguments); … }`
 * with `MyFormatter.prototype = new FormatterBase()`. An ES class could not be
 * used that way, so this is a plain constructor function with its members on the
 * prototype, which behaves identically for `new FormatterBase(…)` and `instanceof`.
 */
export interface FormatterBaseConstructor {
  new (format?: string, cultureName?: string): FormatterBase;
  (format?: string, cultureName?: string): void;
  prototype: FormatterBase;
}

function FormatterBaseImpl(this: FormatterBase, format?: string, cultureName?: string): void {
  this.formatCached = format;
  this.cultureName = cultureName;
  this.typeName = '';
}

export const FormatterBase = FormatterBaseImpl as unknown as FormatterBaseConstructor;

Object.defineProperties(FormatterBase.prototype, {
  formatString: {
    configurable: true,
    writable: true,
    value: function (this: FormatterBase, value?: string): string | undefined {
      // The base ignores any value argument (trial probe) and answers the stored
      // pattern as-is: no pattern, no string (trial probe answers `undefined`).
      void value;
      return this.formatCached;
    },
  },
  format: {
    configurable: true,
    writable: true,
    value: function (this: FormatterBase, _obj: unknown, _options?: Record<string, unknown>): string | null {
      return null;
    },
  },
  parse: {
    configurable: true,
    writable: true,
    value: function (this: FormatterBase, _text: string): unknown {
      return null;
    },
  },
  /**
   * Serialises the own data fields in the order they were created:
   * `{ formatCached, cultureName, typeName }`, plus whatever a subclass or a
   * `fromJSON` call added afterwards. Fields without a value are left out, so
   * `new FormatterBase().toJSON()` answers `{ typeName: '' }`.
   */
  toJSON: {
    configurable: true,
    writable: true,
    value: function (this: FormatterBase): Record<string, unknown> {
      const result: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(this)) {
        if (typeof value === 'function' || value === undefined) continue;
        result[key] = value;
      }
      return result;
    },
  },
  fromJSON: {
    configurable: true,
    writable: true,
    value: function (this: FormatterBase & Record<string, unknown>, settings: Record<string, unknown> | undefined): void {
      if (!settings) return;
      for (const [key, value] of Object.entries(settings)) this[key] = value;
    },
  },
});
// `typeName` is a declared data property: the coverage report and the fallback
// test read its descriptor on the prototype, the value lives on each instance.
instanceProperties(FormatterBase, 'typeName');

export class GeneralFormatter extends FormatterBase {
  constructor(
    format?: string,
    cultureName?: string,
  ) {
    super(format, cultureName);
  }
  /** The stored pattern; a general formatter without one behaves as `General`. */
  private get pattern(): string {
    return this.formatCached || 'General';
  }
  formatString(): string;
  formatString(value: string): this;
  formatString(value?: string): string | this {
    if (value === undefined) return this.pattern;
    this.formatCached = value || 'General';
    return this;
  }
  /**
   * The general formatter serialises as the pattern plus the culture it localises
   * with — under the key `customerCultureName`, unlike the base class — and carries
   * no `typeName`.
   */
  toJSON(): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    if (this.formatCached !== undefined) result.formatCached = this.formatCached;
    if (this.cultureName !== undefined) result.customerCultureName = this.cultureName;
    return result;
  }
  format(value: unknown, data?: FormattedData): string {
    if (value == null) return '';
    if (typeof value === 'boolean') return booleanText(value);
    // SSF accepts primitive text/numbers, whereas the public formatter also
    // accepts calculation errors, arrays and arbitrary application objects.
    if (typeof value === 'object' && !(value instanceof Date)) return String(value);
    if (typeof value === 'number' && !Number.isFinite(value)) return String(value);
    const culture = this.culture();
    // TASK 116: a swapped-separator culture (it-IT) reads its own code punctuation.
    const format = cultureLocalFormat(this.pattern, culture);
    const section = sectionFor(format, value);
    const color = section.match(colors)?.[1];
    if (color && data) {
      data.value = color;
      data.conditionalForeColor = color;
    }
    const raw = value instanceof Date ? dateToSerial(value) : value;
    // TASK 91 (2b): a numeric value formatted with `General` must still localise its decimal
    // and group separators with the current culture (the trial shows `396,5` under it-it).
    const general = format.toLowerCase() === 'general';
    let numericGeneral = general && typeof raw === 'number';
    let text: string;
    if (general && typeof raw === 'number' && !(value instanceof Date)) {
      // TASK 91: the trial's `General` text of a number is its `String()` form (`1234567890123`,
      // `-1e-12`, `1e+21` — not the 11-digit scientific form the SSF engine produces); the
      // culture's separators are applied below by `localizeNumber`. A Date keeps the date text
      // below (its serial number must never leak into `getText`).
      text = String(raw);
    }
    else if (general && value instanceof Date) {
      const date = value as Date;
      const hasTime = date.getHours() || date.getMinutes() || date.getSeconds() || date.getMilliseconds();
      /* TASK 114: the `General` text of a Date follows the culture's short date pattern
       * (it-IT `dd/MM/yyyy`: day first, like the Italian `General` number separators of
       * TASK 91). Two cultures are measured on the trial instead of derived: en-US is
       * `M/d/yyyy` (same output as the old hard-coded pattern) and ja-JP `yyyy-MM-dd`
       * (measured `2026-11-25`, NOT its `yyyy/MM/dd` short pattern). */
      let datePattern = culture.DateTimeFormat.shortDatePattern ?? 'M/d/yyyy';
      if (culture.name().toLowerCase() === 'ja-jp') datePattern = 'yyyy-MM-dd';
      text = SSF.format(hasTime ? `${datePattern} h:mm:ss` : datePattern, dateSerialForSSF(raw as number));
    }
    else {
      try {
        if (typeof raw === 'number' && !SSF.is_date(section)) {
          const sections = splitSections(format);
          const conditional = sections.slice(0, 2).some((s) => /\[(?:[<>]=?|=|<>)/.test(s));
          const numericFormat = officialNumberSection(section.replace(/\[(?:<=|>=|<>|<|>|=)-?[\d.]+\]/g, ''), Math.abs(raw as number));
          try {
            text = SSF.format(numericFormat, Math.abs(raw));
          } catch {
            // TASK 116: group placeholders SSF rejects are rendered with the trial's rule.
            const loose = looseNumberText(numericFormat, raw as number);
            if (loose === null) throw new Error(`unsupported format |${numericFormat}|`);
            text = loose;
          }
          if (raw < 0 && (sections.length === 1 || conditional) && !/^-/.test(text)) text = '-' + text;
          const exponent = section.match(/[eE][+-](0+)/)?.[1].length;
          if (exponent)
            text = text.replace(
              /([eE][+-]?)(\d+)/,
              (_match, prefix: string, digits: string) => prefix + digits.padStart(exponent, '0'),
            );
        } else text = SSF.format(format, SSF.is_date(section) && typeof raw === 'number' ? dateSerialForSSF(raw, section) : (raw as number | string));
      } catch {
        // TASK 116 (measured on the trial): a code the engine cannot parse still renders the
        // value the `General` way (`#]##0[00` -> "1234.5"), the cell is never left broken. The
        // unsupported pattern is warned once instead of throwing on every repaint.
        warnUnparsable(format);
        text =
          value instanceof Date
            ? SSF.format(
                (value.getHours() || value.getMinutes() || value.getSeconds() || value.getMilliseconds())
                  ? 'm/d/yyyy h:mm:ss'
                  : 'm/d/yyyy',
                raw as number,
              )
            : String(raw);
        numericGeneral = true;
      }
    }
    if (SSF.is_date(section)) text = this.localizeDate(text, culture);
    else text = this.localizeNumber(text, culture, section, numericGeneral);
    if (data) data.content = this.content(text, culture);
    return text;
  }
  parse(input: string, fromSetText = false): unknown {
    const text = input.trim();
    if (!text) return null;
    // TASK 134 (`setText_bool`): the trial's `setText` on a General cell keeps `true`/`false`
    // as TEXT — only the interactive editor coerces them.
    if (/^(true|false)$/i.test(text)) return fromSetText ? input : text.toLowerCase() === 'true';
    if (this.pattern === '@') return input;
    const culture = this.culture();
    const general = /^general$/i.test(this.pattern);
    // TASK 134 (`setText_date` vs `setText_fmtdate`): `setText` parses dates only when the
    // cell carries a DATE pattern — a General cell keeps the raw text (`4/5/2024` stays a
    // string), while the editor (fromSetText = false) still parses them.
    if ((general || SSF.is_date(this.pattern)) && (!fromSetText || SSF.is_date(this.pattern)) && /[\d]/.test(text)) {
      const date = this.parseDate(text, culture);
      if (date) return date;
    }
    const num = this.parseNumber(text, culture);
    if (num !== null) return num;
    return general ? input : null;
  }
  private culture(): CultureInfo {
    // TASK 115 probe on the trial: a locale tag inside the format code (`[$-410]`) does NOT
    // switch the separators when the matching language pack is not active — the trial keeps
    // the running culture's separators. Only the running culture (set via CultureManager or
    // the Designer) localises numbers.
    return CultureManager.getCultureInfo(this.cultureName ?? CultureManager.culture()) ?? CultureManager.getCultureInfo('en-us');
  }
  private localizeNumber(text: string, culture: CultureInfo, section: string, numericGeneral = false): string {
    const nf = culture.NumberFormat;
    const decimal = nf.numberDecimalSeparator ?? '.',
      group = nf.numberGroupSeparator ?? ',';
    // Only unquoted numeric punctuation is localized. Literal prefixes and suffixes retain their spelling.
    if (decimal === '.' && group === ',') return text;
    const first = text.search(/\d/),
      last = Math.max(...[...text.matchAll(/\d/g)].map((m) => m.index ?? 0));
    if (first < 0 || (!/[0#?]/.test(section) && !numericGeneral)) return text;
    return (
      text.slice(0, first) +
      text.slice(first, last + 1).replace(/[.,]/g, (c) => (c === '.' ? decimal : group)) +
      text.slice(last + 1)
    );
  }
  private localizeDate(text: string, culture: CultureInfo): string {
    const en = CultureManager.getCultureInfo('en-us').DateTimeFormat,
      local = culture.DateTimeFormat;
    const replacements = new Map<string, string>();
    for (const key of ['monthNames', 'abbreviatedMonthNames', 'dayNames', 'abbreviatedDayNames'] as const) {
      en[key]?.forEach((word, i) => {
        if (word && local[key]?.[i]) replacements.set(word, local[key]![i]);
      });
    }
    if (local.amDesignator) replacements.set('AM', local.amDesignator);
    if (local.pmDesignator) replacements.set('PM', local.pmDesignator);
    return text.replace(/[A-Za-z]+/g, (word) => replacements.get(word) ?? word);
  }
  private content(text: string, culture: CultureInfo): { type: string; value: string }[] {
    const decimal = culture.NumberFormat.numberDecimalSeparator ?? '.',
      group = culture.NumberFormat.numberGroupSeparator ?? ',';
    const tokens: { type: string; value: string }[] = [];
    for (const value of text.match(/\d+|[^\d]/g) ?? []) {
      const type = /^\d/.test(value)
        ? 'number'
        : value === decimal
          ? 'decimalSeparator'
          : value === group
            ? 'groupSeparator'
            : 'text';
      const last = tokens.at(-1);
      if (type === 'text' && last?.type === type) last.value += value;
      else tokens.push({ type, value });
    }
    return tokens;
  }
  private parseNumber(input: string, culture: CultureInfo): number | null {
    const nf = culture.NumberFormat;
    let text = input;
    const literals = [...this.pattern.matchAll(/"([^"]*)"|\\(.)/g)]
      .map((match) => match[1] ?? match[2])
      .filter(Boolean);
    for (const literal of literals) {
      if (text.startsWith(literal)) text = text.slice(literal.length);
      if (text.endsWith(literal)) text = text.slice(0, -literal.length);
    }
    text = text.trim();
    const negative = /^\(.*\)$/.test(text);
    if (negative) text = text.slice(1, -1);
    for (const currency of new Set([nf.currencySymbol, '$', '€', '£', '¥', '¤']))
      if (currency) text = text.split(currency).join('');
    const group = nf.numberGroupSeparator ?? ',',
      decimal = nf.numberDecimalSeparator ?? '.';
    /* TASK 125 (measured on the trial, en-US and it-IT, `.probe/t125-p12.log`): the trial only
     * turns typed text into a number when the group separators GROUP correctly — every group is
     * exactly three digits (`1,234.5` yes; `12,34`, `1,2345`, `12,345,6`, `1,2e3`, `12.34` (it)
     * no, they stay strings). Dropping the separators without checking (`12,5` -> 125) let our
     * cells swallow mistyped numbers the trial keeps as text. Validate before dropping; text
     * without any group separator (`.5`) and fractions (`# ?/?` patterns) keep the old flow. */
    const trimmed = text.trim();
    const percent = /%$/.test(trimmed);
    const core = trimmed.replace(/%$/, '').trim();
    const groupEsc = group.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const decimalEsc = decimal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (group && !groupEsc.includes('\\/') && core.includes(group) && !core.includes('/')
      && !new RegExp(`^[+-]?(?:(?:\\d+|\\d{1,3}(?:${groupEsc}\\d{3})+)(?:${decimalEsc}\\d*)?|${decimalEsc}\\d+)(?:[eE][+-]?\\d+)?$`).test(core)) return null;
    let norm = core;
    if (group) norm = norm.split(group).join(''); // drop while unambiguous, THEN fold the decimal separator
    if (decimal !== '.') norm = norm.split(decimal).join('.');
    text = norm.trim();
    const fraction = text.match(/^(-?\d+\s+)?(\d+)\/(\d+)$/);
    if (fraction && /\?\s*\//.test(this.pattern)) {
      const integer = Number(fraction[1] ?? 0),
        denominator = Number(fraction[3]);
      return denominator
        ? (integer < 0 ? -1 : 1) * (Math.abs(integer) + Number(fraction[2]) / denominator)
        : null;
    }
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) return null;
    const result = (Number(text) * (negative ? -1 : 1)) / (percent ? 100 : 1);
    return Number.isFinite(result) ? result : null;
  }
  private parseDate(text: string, culture: CultureInfo): Date | null {
    const time = text.match(/^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?\s*(AM|PM)?$/i);
    if (time) {
      let hour = Number(time[1]);
      const minute = Number(time[2]),
        second = Number(time[3] ?? 0);
      if (time[5]) {
        if (hour < 1 || hour > 12) return null;
        hour = (hour % 12) + (time[5].toUpperCase() === 'PM' ? 12 : 0);
      }
      if (hour > 23 || minute > 59 || second > 59) return null;
      return new Date(1899, 11, 30, hour, minute, second, Math.round(Number('0.' + (time[4] ?? 0)) * 1000));
    }
    const parts = text.match(
      /^(\d{1,4})[-/.](\d{1,2})[-/.](\d{1,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM))?)?$/i,
    );
    if (parts) {
      const order = (culture.DateTimeFormat.shortDatePattern ?? 'M/d/yyyy').toLowerCase();
      let y: number, m: number, d: number;
      if (parts[1].length === 4) {
        y = +parts[1];
        m = +parts[2];
        d = +parts[3];
      } else {
        y = +parts[3];
        m = +(order.startsWith('d') ? parts[2] : parts[1]);
        d = +(order.startsWith('d') ? parts[1] : parts[2]);
      }
      if (y < 100) y += y < 30 ? 2000 : 1900;
      let h = +(parts[4] ?? 0);
      if (parts[7]) h = (h % 12) + (parts[7].toUpperCase() === 'PM' ? 12 : 0);
      const result = new Date(y, m - 1, d, h, +(parts[5] ?? 0), +(parts[6] ?? 0));
      return result.getFullYear() === y &&
        result.getMonth() === m - 1 &&
        result.getDate() === d &&
        h < 24 &&
        +(parts[5] ?? 0) < 60 &&
        +(parts[6] ?? 0) < 60
        ? result
        : null;
    }
    /* TASK 114: a day/month (or month/day) pair without a year — the official's "25/11" and
     * "25-11" under it-IT read as 25 November of the CURRENT year (day first, exactly like the
     * full forms above); en-US keeps month first. An impossible pair (month > 12) stays text. */
    const partial = text.match(/^(\d{1,2})[-/](\d{1,2})$/);
    if (partial) {
      const order = (culture.DateTimeFormat.shortDatePattern ?? 'M/d/yyyy').toLowerCase();
      const a = +partial[1], b = +partial[2];
      const m = order.startsWith('d') ? b : a;
      const d = order.startsWith('d') ? a : b;
      const y = new Date().getFullYear();
      const date = new Date(y, m - 1, d);
      if (date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d) return date;
      return null;
    }
    const monthText = text.match(/^(?:(\d{1,2})[\s-]+)?([\p{L}]+)[\s-]+(\d{1,4})(?:,?\s+(\d{2,4}))?$/u);
    if (monthText) {
      const months = culture.DateTimeFormat.monthNames ?? [],
        abbr = culture.DateTimeFormat.abbreviatedMonthNames ?? [];
      const m = months.findIndex((x) => x.toLowerCase() === monthText[2].toLowerCase());
      const index = m >= 0 ? m : abbr.findIndex((x) => x.toLowerCase() === monthText[2].toLowerCase());
      if (index >= 0) {
        const d = Number(monthText[1] ?? monthText[3]),
          y = Number(monthText[4] ?? (monthText[1] ? monthText[3] : new Date().getFullYear()));
        const date = new Date(y, index, d);
        if (date.getDate() === d) return date;
      }
    }
    return null;
  }
}

// The official contract declares `format`/`parse` on `GeneralFormatter` too;
// `format` is an own override, the inherited pair is re-declared as own
// descriptors (TASK 105, same pattern as the slicer/chart anchors).
ownMembers(GeneralFormatter, 'format', 'formatString', 'parse');
