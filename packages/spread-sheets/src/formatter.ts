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
/**
 * TASK 156 item 6: `General` text of a Date the `ssf` engine cannot render (serials < 1, the
 * epoch day 1899-12-30 carrying a pure time). Only the numeric pattern tokens the built-in
 * cultures use (`M/d/yyyy`, `dd/MM/yyyy`, `yyyy/MM/dd`, `yyyy-MM-dd`) are expanded; the time is
 * the `h:mm:ss` form `ssf` prints (unpadded 24-hour hour, padded minutes/seconds).
 */
function generalDateText(date: Date, pattern: string, hasTime: boolean): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  const tokens: Record<string, string> = {
    yyyy: String(date.getFullYear()), MM: pad(date.getMonth() + 1), dd: pad(date.getDate()),
    M: String(date.getMonth() + 1), d: String(date.getDate()),
  };
  let text = '';
  for (let i = 0; i < pattern.length;) {
    const key = ['yyyy', 'MM', 'dd', 'M', 'd'].find((k) => pattern.startsWith(k, i));
    if (key) { text += tokens[key]; i += key.length; }
    else { text += pattern[i]; i++; }
  }
  if (hasTime) text += ` ${date.getHours()}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  return text;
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
/** TASK 155 item 5: the run of bare scale commas directly touching the last placeholder
 *  (`#,##0,"K"` -> 1, `#,##0,,,"M"` -> 3, `#,##0,"K,"` -> 1: the quoted comma is a literal). */
function scaleCommasAfter(lastDig: number, toks: { k: string }[]): number {
  let run = 0;
  for (let i = lastDig + 1; i < toks.length; i++) if (toks[i].k === 'comma') run++; else break;
  return run;
}
/**
 * The K/M scale divisor of a numeric section (TASK 155 item 5): 1000 per bare comma that directly
 * follows the last digit placeholder (`#,##0,"K"` -> 1000, `#,##0,,,"M"` -> 1e9, `#,##0,"K,"` ->
 * 1000). Quoted text, `[...]` tags, `\x` escapes and `_.` spacing runs are single literal tokens;
 * percent and exponent sections are never scaled.
 */
export function sectionScaleDivisor(section: string): number {
  if (/%|[eE][+-]/.test(section.replace(/"[^"]*"|\\.|\[[^\]]*\]|_.|\*[^\s]?/g, ''))) return 1;
  const last = lastDigitAt(section);
  if (last < 0) return 1;
  let run = 0;
  for (let i = last; i < section.length; ) {
    if (section[i] !== ',') break;
    run++;
    i++;
  }
  return Math.pow(1000, run);
}
/** True when the section's scale commas run to the END of the code (SSF scales those itself). */
function sectionKeepsNativeScale(section: string): boolean {
  const last = lastDigitAt(section);
  return last >= 0 && /^,+$/.test(section.slice(last));
}
/** Index just past the last `#`/`0` placeholder of the section (quote/bracket/escape aware). */
function lastDigitAt(section: string): number {
  let last = -1;
  for (let i = 0; i < section.length; i++) {
    const ch = section[i];
    if (ch === '#') { last = i + 1; continue; }
    if (ch === '0') { last = i + 1; continue; }
    if (ch === '"') {
      let k = i + 1;
      while (k < section.length) {
        if (section[k] === '"' && section[k + 1] === '"') { k += 2; continue; }
        if (section[k] === '"') break;
        k++;
      }
      i = k;
      continue;
    }
    if (ch === '\\') { i++; continue; }
    if (ch === '[') {
      const end = section.indexOf(']', i);
      i = end < 0 ? section.length : end;
      continue;
    }
    if (ch === '_') { i++; continue; }
  }
  return last;
}
/** Split a format section into quote/bracket/escape-aware tokens (TASK 155 item 5). */
export interface FormatToken {
  k: 'q' | 'dig' | 'sp' | 'slash' | 'lit' | 'comma';
  n: number;
  s: string;
}
export function sectionTokens(section: string): FormatToken[] {
  const toks: FormatToken[] = [];
  let i = 0;
  while (i < section.length) {
    const ch = section[i];
    if (ch === '"') {
      let k = i + 1;
      let s = '';
      while (k < section.length) {
        if (section[k] === '"' && section[k + 1] === '"') { s += '"'; k += 2; continue; }
        if (section[k] === '"') break;
        s += section[k];
        k++;
      }
      toks.push({ k: 'lit', n: 1, s });
      i = k + 1;
      continue;
    }
    if (ch === '\\') { toks.push({ k: 'lit', n: 1, s: section[i + 1] ?? '' }); i += 2; continue; }
    if (ch === '[') {
      const end = section.indexOf(']', i);
      toks.push({ k: 'lit', n: 1, s: section.slice(i, end < 0 ? section.length : end + 1) });
      i = end < 0 ? section.length : end + 1;
      continue;
    }
    if (ch === '_') { toks.push({ k: 'lit', n: 1, s: ' ' }); i += 2; continue; }
    if (ch === '?') {
      let j = i;
      while (section[j] === '?') j++;
      toks.push({ k: 'q', n: j - i, s: section.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === '#' || ch === '0') { toks.push({ k: 'dig', n: 1, s: ch }); i++; continue; }
    if (ch === ' ') { toks.push({ k: 'sp', n: 1, s: ' ' }); i++; continue; }
    if (ch === '/') { toks.push({ k: 'slash', n: 1, s: '/' }); i++; continue; }
    if (ch === ',') { toks.push({ k: 'comma', n: 1, s: ',' }); i++; continue; }
    toks.push({ k: 'lit', n: 1, s: ch });
    i++;
  }
  return toks;
}

/** The `?`-fraction structure of a section, or null when the section is not a pure fraction code. */
export function fractionParts(
  section: string,
): { groups: number[]; placeholder: boolean; numDigits: number; denDigits: number; fixedDen: number; tail: string } | null {
  if (/,/.test(section)) return null;
  const toks = sectionTokens(section);
  const slash = toks.findIndex((t) => t.k === 'slash');
  if (slash < 0 || !toks.some((t) => t.k === 'q')) return null;
  let a = slash - 1;
  const numToks: FormatToken[] = [];
  while (a >= 0 && (toks[a].k === 'q' || toks[a].k === 'dig')) { numToks.unshift(toks[a]); a--; }
  if (!numToks.length) return null;
  const intRaw = toks.slice(0, a + 1);
  if (intRaw.some((t) => t.k === 'lit' || t.k === 'comma')) return null;
  const groups: number[] = [];
  const groupKinds: string[] = [];
  let cur = 0;
  let curKind = 'dig';
  for (const t of intRaw) {
    if (t.k === 'sp') {
      if (cur) { groups.push(cur); groupKinds.push(curKind); }
      cur = 0;
      curKind = 'dig';
    } else {
      if (t.k === 'q') curKind = 'q';
      cur += t.k === 'q' ? t.n : 1;
    }
  }
  if (cur) { groups.push(cur); groupKinds.push(curKind); }
  let c = slash + 1;
  while (toks[c] && toks[c].k === 'sp') c++;
  const denToks: FormatToken[] = [];
  while (c < toks.length && (toks[c].k === 'q' || toks[c].k === 'dig')) { denToks.push(toks[c]); c++; }
  // A denominator written as plain digits (`# ?/8`, `# ?/4`) is FIXED: the literal digits belong to
  // the field, not to the trailing text, and the trial keeps such a fraction unreduced
  // (`# ?/4` on 1.5 renders "1 2/4", on 2.5 "2 2/4" — TASK 155 item 5).
  let fixedDigits = '';
  if (!denToks.some((t) => t.k === 'q')) {
    while (c < toks.length && toks[c].k === 'lit' && /^[0-9]+$/.test(toks[c].s)) { fixedDigits += toks[c].s; c++; }
  }
  if (!denToks.length && !fixedDigits) return null;
  const tailToks = toks.slice(c);
  if (tailToks.some((t) => t.k !== 'lit')) return null;
  return {
    groups,
    placeholder: groupKinds[0] === 'q',
    numDigits: numToks.reduce((n, t) => n + (t.k === 'q' ? t.n : 1), 0),
    denDigits: denToks.length ? denToks.reduce((n, t) => n + (t.k === 'q' ? t.n : 1), 0) : fixedDigits.length,
    fixedDen: denToks.length ? 0 : Number(fixedDigits),
    tail: tailToks.map((t) => t.s).join(''),
  };
}

/**
/**
 * The trial's `?`-fraction candidate search (TASK 155 item 5, probes `.probe/t155/{e,f,g,h,i,j,k,l}-trial.json`):
 * among the denominators the `?` slots allow (`den <= 10^denDigits - 1`, or the fixed denominator of
 * `# ?/8`) the closest `num/den` to `target` wins (`num = round(target * den)`); an exact match stops
 * the scan, so 0.2 renders 1/5 rather than 2/10, and ties fall back to the SMALLEST denominator
 * (`?/?` on 0.99999 -> 1/1). A one-`?` denominator field limits the scan to 9: 0.1 -> 1/9,
 * 0.0625 -> 1/9, 0.7 -> 5/7 (the SSF engine's own search answers 2/3 — measured on the trial).
 */
export function fractionCandidate(target: number, denLimit: number): { num: number; den: number } {
  let bestNum = 0, bestDen = 1, bestErr = Math.abs(target);
  for (let den = 1; den <= denLimit; den++) {
    const num = Math.round(target * den);
    const err = Math.abs(target - num / den);
    if (err < bestErr - 1e-15) {
      bestNum = num;
      bestDen = den;
      bestErr = err;
      if (err <= 1e-15) break;
    }
  }
  return { num: bestNum, den: bestDen };
}

/**
 * TASK 155 item 5 (probes `.probe/t155/{e,f,g,h,i,j,k,l,m}-trial.json`, trial `fractions`/
 * `fractions2`/`fraction_matrix`/`frac_probe`/`frac_tiny`/`frac_bounds`/`frac_cut`/`frac_pad`):
 * render a `?`-fraction section the way the trial does. The two families differ:
 *  - an INTEGER CELL exists (`# ?/?`, `0 ?/?`, `## ?/?`, `?? ?/?`, `# ??/??`, `# ?/??`, `# ?/8`):
 *    the value renders as `int` + `num/den`; the numerator field is padded LEFT and the
 *    denominator field RIGHT to their `?` slots (`# ??/??` 1.5 -> "1  1/2 "), the integer cell and
 *    its separating space are DROPPED when the integer part is zero (`# ?/?` 0.333333 -> "1/3",
 *    SSF pads " 1/3"), except in a `?` integer group whose slots stay blank (`?? ?/?` 0.333333 ->
 *    "   1/3"). A candidate that vanishes (`num = 0`: `# ?/?` 0.03) or reaches the whole unit
 *    (`# ?/?` 0.99999, 1.03) renders the integer — `0` when there is none — followed by blank
 *    fields with the slash blanked too (`"1    "`, `"0    "`).
 *  - NO integer cell (`?/?`, `??/??`): the whole value rides in the merged numerator field
 *    (`?/?` 1.5 -> "3/2", 12.5 -> "25/2", `??/??` 1.03 -> "69/67", 1.01 -> "100/99"), padded
 *    left/right as above (`??/??` 0.5 -> " 1/2 "), and the sign of a value below one is DROPPED
 *    (`??/??` -0.6875 -> "11/16"); for a negative value with an integer part the trial merges
 *    `int*den - num` (`?/?` -2.5 -> "-3/2", -1.5 -> "-1/2", `??/??` -3.25 -> "-11/4 ").
 * `showSign` is false when the value was routed to a dedicated negative section
 * (`# ?/?;[Red]# ?/?` -0.333333 -> "1/3"). Returns null for sections this does not cover.
 */
export function fractionText(section: string, value: number, showSign = true): string | null {
  const part = fractionParts(section.replace(/\[(?:Black|Blue|Cyan|Green|Magenta|Red|White|Yellow|Color\d+)\]/gi, ''));
  if (!part) return null;
  const { groups, placeholder, numDigits, denDigits, fixedDen, tail } = part;
  const slotLess = groups.length === 0;
  const denLimit = fixedDen > 0 ? fixedDen : Math.pow(10, denDigits) - 1;
  const abs = Math.abs(value);
  const mag = Math.abs(Math.trunc(value));
  const sign = value < 0 && showSign ? '-' : '';
  const frac = abs - mag;
  /* A fixed denominator (`# ?/4`, `# ?/8`) is never reduced: the numerator is simply the fraction
   * rounded to that denominator, and it may round over the whole unit (`# ?/4` on 1.99). */
  const cand = fixedDen > 0 ? { num: Math.round(frac * fixedDen), den: fixedDen } : fractionCandidate(frac, denLimit);
  let num = cand.num;
  let den = cand.den;

  if (slotLess) {
    if (num >= den) { num = mag > 0 ? mag * den + num : 1; den = 1; }
    else if (mag > 0) num = Math.abs(mag * den + (sign ? -num : num));
    if (num === 0) return '0';
    const out = `${String(num).padStart(numDigits, ' ')}/${String(den).padEnd(denDigits, ' ')}`;
    return `${mag > 0 ? sign : ''}${out}${tail}`;
  }

  let intVal = mag;
  if (num >= den) { intVal = mag + 1; num = 0; }
  const intText = intVal > 0 ? String(intVal).padStart(placeholder ? groups[0] : 1, ' ') : '0';
  if (num === 0)
    return `${sign}${intText} ${' '.repeat(numDigits)} ${' '.repeat(denDigits)}${tail}`;
  const fraction = `${String(num).padStart(numDigits, ' ')}/${String(den).padEnd(denDigits, ' ')}`;
  if (intVal === 0) return `${placeholder ? ' '.repeat(groups[0]) + ' ' : ''}${sign}${fraction}${tail}`;
  return `${sign}${intText} ${fraction}${tail}`;
}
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
  /* TASK 155 item 5 (probes `.probe/t155/a-before.json`/`d-trial.json`/`f-trial.json`, trial
   * `formats`/`formats2`/`scaling_rewrite`): the K/M scaling is the BARE-comma run that touches
   * the last placeholder — `#,##0,"K"` (1234 -> "1K"), `#,"K"` -> "1K", `#,##0,"K,"` (the quoted
   * comma is literal, "1K,"), `#,##0,,,"M"` on 12345678901234 -> "12,346M", `#,##0.0,"K"` on
   * 1234567 -> "1,234.6K". The SSF engine scales such sections itself when they are handed to it
   * unmodified; the old "last token is a comma -> literal-render" rule destroyed the scaling.
   * New rule: count the scale run, and when it is > 0 hand SSF the SCALED value with the scale
   * commas stripped (`#,##0,"K"` -> SSF `#,##0"K"` of 1.234), keeping every literal. */
  const scaleRun = scaleCommasAfter(lastDig, toks);
  const scaledAbs = scaleRun > 0 ? Math.abs(absValue) / Math.pow(1000, scaleRun) : Math.abs(absValue);
  // The section with its scale-comma tokens removed, tail literals kept (`#,##0,"K"` -> `#,##0"K"`).
  const stripScale = () => toks.filter((t, i) => !(t.k === 'comma' && i > lastDig)).map((t) => t.s).join('');
  const intEnd = Math.min(lastDig, dot >= 0 ? dot : toks.length - 1);
  const groupingValid = (() => {
    const middle = toks.slice(firstDig, lastDig + 1);
    if (dot < 0 && middle.some((t) => t.k === 'lit')) return false;
    let run = 0;
    let seen = false;
    for (const t of toks.slice(0, intEnd + 1)) {
      if (t.k === 'dig') run++;
      else if (t.k === 'comma') {
        if (seen && run !== 3) return false;
        seen = true;
        run = 0;
      }
    }
    if (seen && run !== 3) return false;
    return true;
  })();
  const manualRender = (intReq: number, grouped: boolean, decLen: number): string => {
    const fixed = scaledAbs.toFixed(decLen);
    const [intStr, decStr = ''] = fixed.split('.');
    let intOut = intStr.length < intReq ? intStr.padStart(intReq, '0') : intStr;
    if (grouped) intOut = intOut.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return intOut + (decLen > 0 ? '.' + decStr : '');
  };
  const asLiteral = (text: string) => '"' + text.replace(/"/g, '""') + '"';
  const lits = (from: number, to: number) => toks.slice(from, to).filter((t) => t.k === 'lit').map((t) => t.s).join('');

  /* Hybrids we do not touch: percent scaling, scientific `E+` codes — the official quirks there
   * are not locale-relevant, and SSF parses them (TASK 116 measured `0,00%` 0.1899 -> "019%"
   * through SSF's own percent path, so the comma-merge rewrite must not pre-empt it). */
  const bare = section.replace(/"[^"]*"|\\.|\[[^\]]*\]|_.|\*[^\s]?|_?[*?]/g, '');
  const hybrid = /%|[eE][+-]/.test(bare);

  if (dot < 0 && !hybrid) {
    // TASK 155 item 5: a canonical section (SSF parses it) only loses its scale commas when a
    // literal follows them — SSF scales `#,##0,` itself, but `#,##0,"K"` must be handed to it
    // pre-scaled as `#,##0"K"`.
    if (groupingValid) return scaleRun > 0 && toks.length > lastDig + 1 + scaleRun ? stripScale() : section;
    // Comma-only section with broken grouping: the trial merges ALL placeholders into one grouped
    // integer template — but only when nothing but placeholders and commas sits between the first
    // and the last placeholder. With a literal between them (e.g. `# "txt.",##0`) both engines
    // agree the literal splits the pattern, and SSF already matches there.
    const middle = toks.slice(firstDig, lastDig + 1);
    if (middle.some((t) => t.k === 'lit')) return section;
    const all = middle.filter((t) => t.k === 'dig');
    const required = all.filter((t) => t.d === '0').length;
    return asLiteral(lits(0, firstDig) + manualRender(required, true, 0) + lits(lastDig + 1 + scaleRun, toks.length));
  }

  if (hybrid) return section; // percent / exponent codes keep their own engine path

  // --- Section with a decimal point ---
  const decDigits = toks.slice(dot + 1).filter((t) => t.k === 'dig');
  if (decDigits.length === 0) {
    // comma only in the integer part: SSF handles it (scaled natively when the commas trail the section)
    if (scaleRun > 0 && toks.length > lastDig + 1 + scaleRun) return stripScale();
    return section;
  }
  const S = decDigits.length;
  const R = decDigits.filter((t) => t.d === '0').length;
  const frac = scaledAbs.toFixed(Math.min(S, 20)).split('.')[1] ?? '';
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
  if (groupsValid && decCanonical) {
    // TASK 155 item 5: keep SSF's own scaling when the section ends with the scale commas; strip
    // them (and pre-scale) when a literal follows — SSF does not scale `#,##0.00,"K"`.
    if (scaleRun > 0 && toks.length > lastDig + 1 + scaleRun) return stripScale();
    return section;
  }
  if (groupsValid) {
    // only the decimal run needs the official rewrite
    const tailLits = toks.slice(dot + 1).filter((t) => t.k === 'lit').map((t) => t.s).join('');
    return stripScale().slice(0, dotTok.at + 1) + '0'.repeat(L) + tailLits;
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
  console.warn(`Sheetsmith: NotImplemented: GeneralFormatter format ${format} — the value is shown the General way.`);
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
/**
 * Blank out the quoted, escaped and bracketed runs of a format code (every masked character keeps
 * its slot), so a token search only ever sees real format tokens.
 */
function tokenMask(code: string): string {
  let out = '';
  let quoted = false,
    escaped = false,
    bracket = false;
  for (const char of code) {
    if (escaped) {
      escaped = false;
      out += '!';
      continue;
    }
    if (char === '\\') {
      escaped = true;
      out += '\\';
      continue;
    }
    if (quoted) {
      if (char === '"') quoted = false;
      out += '!';
      continue;
    }
    if (char === '"') {
      quoted = true;
      out += '!';
      continue;
    }
    if (bracket) {
      if (char === ']') bracket = false;
      out += '!';
      continue;
    }
    if (char === '[') {
      bracket = true;
      out += '!';
      continue;
    }
    out += char;
  }
  return out;
}

const MERIDIEM_TOKEN = /(?<![a-zA-Z])(?:tt|t)(?![a-zA-Z])/g;
const TIME_TOKEN = /(?<![a-zA-Z])(?:AM\/PM|A\/P|yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|hh|h|HH|H|mm|m|ss|s)(?![a-zA-Z])/;
const HOUR_24 = /(?<![a-zA-Z])(?:HH|H)(?![a-zA-Z])/;
const HOUR_12 = /(?<![a-zA-Z])(?:hh|h)(?![a-zA-Z])/;

/**
 * TASK 155 item 1 (probe `.probe/t155/so4.json` `time_formats`, measured on the trial): `tt` and `t`
 * are the trial's meridiem tokens and they follow the HOUR token they sit next to — `h:mm tt` on
 * 22:30 is "10:30 PM", `hh:mm tt` is "10:30 PM", `h:mm t` is "10:30 P", while the 24-hour tokens
 * keep their clock beside the designator: `H:mm tt` and `HH:mm tt` give "22:30 PM". A lone `tt`/`t`
 * (no other date or time placeholder in the section) is plain text ("tt").
 *
 * The bundled `ssf` engine has no `tt`/`t` token — it echoed them literally, which is why our cells
 * showed "22:30 tt" — and its `AM/PM`/`A/P` tokens force the 12-hour clock on EVERY hour token, so
 * it cannot express "24-hour clock + designator" either. The tokens are therefore rewritten before
 * the engine sees them: `tt` → `AM/PM`, `t` → `A/P` for a 12-hour section, and for a 24-hour section
 * the designator is written as ENGINE-ESCAPED literals (each character behind a backslash), which
 * `ssf` copies verbatim without switching the clock. `localizeDate` below turns the English
 * designators into the culture's own.
 */
function meridiemDateCode(code: string, date: Date | null, culture: CultureInfo): string | null {
  const mask = tokenMask(code);
  const hits = [...mask.matchAll(MERIDIEM_TOKEN)];
  if (!hits.length) return null;
  if (!TIME_TOKEN.test(mask.replace(MERIDIEM_TOKEN, '!'))) return null;
  const clock24 = HOUR_24.test(mask) && !HOUR_12.test(mask);
  const designator = (date ? (date.getHours() >= 12 ? culture.DateTimeFormat.pmDesignator : culture.DateTimeFormat.amDesignator) : 'PM')
    || 'PM';
  let out = '';
  let at = 0;
  for (const hit of hits) {
    out += code.slice(at, hit.index);
    if (clock24) {
      const text = hit[0] === 'tt' ? designator : designator.slice(0, 1);
      out += [...text].map((char) => `\\${char}`).join('');
    } else out += hit[0] === 'tt' ? 'AM/PM' : 'A/P';
    at = hit.index + hit[0].length;
  }
  return out + code.slice(at);
}

function sectionFor(format: string, value: unknown): string | null {
  const sections = splitSections(format);
  if (typeof value === 'string') return sections[3] ?? (sections.length === 1 ? sections[0] : '@');
  const num = value instanceof Date ? dateToSerial(value) : Number(value);
  if (sections.slice(0, 2).some((s) => /\[(?:[<>]=?|=|<>)/.test(s))) {
    for (const section of sections.slice(0, 3)) {
      const condition = section.match(/\[(<=|>=|<>|<|>|=)(-?[\d.]+)\]/);
      if (!condition || matchesCondition(num, condition[1], Number(condition[2]))) return section;
    }
    /* TASK 155 item 5 (probe `.probe/t155/so4.json` `condition_sections`): when NO conditional
     * section matches, a one-section code still applies its only section (`6` with `[=5]"five"`
     * -> "five", `-1234.5` with `[>1000]-#,##0.00` -> "--1,234.50"), while a multi-section code
     * answers with the value the General way (`5` with `[>1000]0;[<0]0` -> "5", `5` with
     * `[>1000]"A";[<0]"B"` -> "5"). */
    return sections.length === 1 ? sections[0] : null;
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
    const chosen = sectionFor(format, value);
    // TASK 155 item 5 (`so4` `condition_sections`): no conditional section matched — the trial shows
    // the value the General way (`5` with `[>1000]0;[<0]0` -> "5").
    if (chosen === null) return new GeneralFormatter('General', this.cultureName).format(value, data);
    const section = chosen;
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
      text = (raw as number) < 1
        // TASK 156 item 6 (`.probe/t156/gen.mjs`): an epoch-day instant (serial < 1 — what an
        // Excel `15:30` paste stores) leaves nothing for `ssf` after the TASK 124 shift, and the
        // trial renders `12/30/1899 15:30:00`. The bundled short patterns are numeric, so render
        // the tokens from the Date components directly for those serials.
        ? generalDateText(date, datePattern, !!hasTime)
        : SSF.format(hasTime ? `${datePattern} h:mm:ss` : datePattern, dateSerialForSSF(raw as number));
    }
    else {
      try {
        if (typeof raw === 'number' && !SSF.is_date(section)) {
          const sections = splitSections(format);
          const conditional = sections.slice(0, 2).some((s) => /\[(?:[<>]=?|=|<>)/.test(s));
          /* TASK 155 item 5 (probes `.probe/t155/d-trial.json`/`f-trial.json`, trial `formats2`/
           * `scaling_rewrite`): a bare comma touching the section's last placeholder scales the
           * value down (`#,##0,"K"` 1234 -> "1K", `#,##0.0,"K"` 1234567 -> "1,234.6K", `#,"K"` ->
           * "1K", `#,##0,,,"M"` 12345678901234 -> "12,346M"). `officialNumberSection` hands SSF the
           * scale-stripped canonical section; the rewrite branches render the SCALED value. */
          const divisor = sectionScaleDivisor(section);
          /* TASK 155 item 5 (trial `formats`: `[Red]-#,##0.00` -> "--1,234.50" on -1234.5,
           * "-1,234.50" on +1234.5): a literal minus at the head of a section is TEXT, not the sign
           * marker — the trial shows it for BOTH signs and adds the value's own sign; SSF does
           * exactly that when it receives the signed value. */
          const headDash = /^\s*(?:\[[^\]]*\]\s*)*-/.test(section) && /[#0]/.test(section);
          /* TASK 155 item 5 (probes `.probe/t155/{e,f,g,h,i,j,k,l}-trial.json`, trial `fractions`/
           * `fractions2`/`fraction_matrix`/`frac_probe`/`frac_tiny`/`frac_bounds`/`frac_cut`/
           * `frac_pad`): the `?/?` fraction family follows the trial's own rendering — candidate
           * search, field padding, integer-cell and sign rules all live in `fractionText`. A
           * fraction section carries no scale commas, so this branch is divisor-free. */
          /* TASK 155 item 5: the sign rule of a fraction section — a dedicated negative section
           * (`# ?/?;[Red]# ?/?`) carries the magnitude only (-0.333333 -> "1/3"), while a
           * one-section or conditional code keeps the minus. A slotless form (`?/?`, `??/??`) drops
           * the minus whenever the value has no integer part (`??/??` -0.5 -> " 1/2 ") — that rule
           * lives inside `fractionText`, which is why the generic sign prefill below is skipped
           * for a fraction render. */
          const negativeSection = sections.length >= 2 && (raw as number) < 0 && !conditional;
          const fractionRender = fractionText(section, raw as number, !negativeSection);
          const numericFormat = officialNumberSection(section.replace(/\[(?:<=|>=|<>|<|>|=)-?[\d.]+\]/g, ''), Math.abs(raw as number));
          // SSF's own scaling only applies when the section code still ENDS with the scale commas;
          // every rewritten form receives the pre-scaled value.
          const engineValue = divisor === 1 || sectionKeepsNativeScale(numericFormat) ? (raw as number) : (raw as number) / divisor;
          try {
            text = fractionRender !== null
              ? fractionRender
              : SSF.format(numericFormat, Math.abs(engineValue));
          } catch {
            // TASK 116: group placeholders SSF rejects are rendered with the trial's rule.
            const loose = looseNumberText(numericFormat, engineValue);
            if (loose === null) throw new Error(`unsupported format |${numericFormat}|`);
            text = loose;
          }
          /* TASK 155 item 5 (probe `.probe/t155/so4.json` `condition_sections`): the sign is a
           * SEPARATE write — the engine always receives the magnitude (that is how the trial rounds
           * `-1234.5` with `0` to "1235"), and the minus is prefixed here, in front of whatever the
           * section's own literal dash printed: `-5` with `[Red]-0` -> "--5", `-1234.5` with
           * `[>1000]0;[Red]-0` (the unconditional else slot of a conditional code) -> "--1235".
           * A section the code picked as its NEGATIVE slot carries the sign itself: `-1234.5` with
           * `#,##0.00;[Red]-#,##0.00` -> "-1,234.50" (TASK 116), `-5` with `[>1000]0;[<0]0` -> "5". */
          const sectionIndex = sections.indexOf(section);
          const selectedConditional = /\[(?:<=|>=|<>|<|>|=)-?[\d.]+\]/.test(section);
          const negativeSlot = (raw as number) < 0 && sectionIndex === 1 && (selectedConditional || !conditional);
          if (fractionRender === null && engineValue < 0 && !negativeSlot
            && (headDash || !/^-/.test(text)))
            text = '-' + text;
          const exponent = section.match(/[eE][+-](0+)/)?.[1].length;
          if (exponent)
            text = text.replace(
              /([eE][+-]?)(\d+)/,
              (_match, prefix: string, digits: string) => prefix + digits.padStart(exponent, '0'),
            );
        } else {
          // TASK 155 item 1: `tt`/`t` are rewritten into tokens the engine understands (see
          // `meridiemDateCode`); every other date code goes to SSF unchanged.
          const date = value instanceof Date ? value : typeof raw === 'number' ? serialToDate(raw) : null;
          const code = meridiemDateCode(format, date, culture);
          text = SSF.format(code ?? format, SSF.is_date(section) && typeof raw === 'number' ? dateSerialForSSF(raw, section) : (raw as number | string));
        }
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
    const num = this.parseNumber(text, culture, !fromSetText);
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
  private parseNumber(input: string, culture: CultureInfo, editorMode = true): number | null {
    const nf = culture.NumberFormat;
    let text = input;
    /* TASK 155 item 8 (probe `.probe/t155/a-before.json`, trial `settext_parse`): the trial's
     * `setText` on a General cell keeps percent, currency-prefixed and parenthesised text as
     * STRINGS (`50%`, `$5`, `(5)`, `€ 5`, `£5`, `¥5`, `$ 5`, `50 %`, `(5%)` all stay text), while
     * `1,234`, `1e3`, ` 12 `, `0012`, `-5`, `.5`, `1,234.5` parse on both paths. The coercion of
     * currency/percent/parentheses belongs to the editor path (typing and `editCell`'s autoFormat,
     * TASK 138), not to the API `setText` path. */
    const trimmed0 = text.trim();
    /* The setText block is pattern-aware (TASK 134 `setText_pct`/`setText_fmtdate` and
     * `worksheet.test`'s `0.00%` + `12.5%` -> 0.125): the trial only refuses the Excel-flavoured
     * spellings when the cell's OWN pattern cannot express them — a General cell keeps `50%`,
     * `$5` and `(5)` as text, a cell that carries a percent / currency / parenthesis pattern parses
     * them. TASK 155 item 8 measured the General side (`a-before.json` `settext_parse`). */
    if (!editorMode) {
      const pattern = this.pattern;
      const symbols = new Set([nf.currencySymbol, '$', '€', '£', '¥', '¤']);
      if (/%$/.test(trimmed0) && !/%/.test(pattern)) return null;
      if (/^\(.*\)$/.test(trimmed0) && !/\(/.test(pattern)) return null;
      if ([...symbols].some((symbol) => symbol && trimmed0.includes(symbol))
        && ![...symbols].some((symbol) => symbol && pattern.includes(symbol))) return null;
    }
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
    if (editorMode) {
      /* TASK 155 item 1 (probe `q-trial` `ec_13`/`ec_14`): the trial strips only the CULTURE's
       * currency symbol — typing `$5` gives 5, while `€5` and `¥ 5` stay strings under en-US. */
      const symbol = nf.currencySymbol;
      if (symbol) text = text.split(symbol).join('');
    }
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
