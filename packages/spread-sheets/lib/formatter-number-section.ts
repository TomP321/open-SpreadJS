import { scaleCommasAfter } from './formatter-scale.ts';
import { numberSectionTokens } from './formatter-number-tokens.ts';
import { rewriteDecimalSection } from './formatter-number-decimals.ts';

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
export function officialNumberSection(
  section: string,
  absValue: number,
): string {
  // A locale tag without a language (`[$-410]`) is IGNORED by the trial (no separator or
  // currency change); SSF would render its currency part, so strip it before SSF.
  if (/\[\$-[0-9a-fA-F]+\]/.test(section))
    section = section.replace(/\[\$-[0-9a-fA-F]+\]/g, '');
  // Tokenize the section into literal runs and placeholder/comma/dot singletons.
  const toks = numberSectionTokens(section);
  const dot = toks.findIndex((t) => t.k === 'dot');
  const firstDig = toks.findIndex((t) => t.k === 'dig');
  const lastDig =
    toks.length - 1 - [...toks].reverse().findIndex((t) => t.k === 'dig');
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
  const scaledAbs =
    scaleRun > 0
      ? Math.abs(absValue) / Math.pow(1000, scaleRun)
      : Math.abs(absValue);
  // The section with its scale-comma tokens removed, tail literals kept (`#,##0,"K"` -> `#,##0"K"`).
  const stripScale = () =>
    toks
      .filter((t, i) => !(t.k === 'comma' && i > lastDig))
      .map((t) => t.s)
      .join('');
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
  const manualRender = (
    intReq: number,
    grouped: boolean,
    decLen: number,
  ): string => {
    const fixed = scaledAbs.toFixed(decLen);
    const [intStr, decStr = ''] = fixed.split('.');
    let intOut = intStr.length < intReq ? intStr.padStart(intReq, '0') : intStr;
    if (grouped) intOut = intOut.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return intOut + (decLen > 0 ? '.' + decStr : '');
  };
  const asLiteral = (text: string) => '"' + text.replace(/"/g, '""') + '"';
  const lits = (from: number, to: number) =>
    toks
      .slice(from, to)
      .filter((t) => t.k === 'lit')
      .map((t) => t.s)
      .join('');

  /* Hybrids we do not touch: percent scaling, scientific `E+` codes — the official quirks there
   * are not locale-relevant, and SSF parses them (TASK 116 measured `0,00%` 0.1899 -> "019%"
   * through SSF's own percent path, so the comma-merge rewrite must not pre-empt it). */
  const bare = section.replace(
    /"[^"]*"|\\.|\[[^\]]*\]|_.|\*[^\s]?|_?[*?]/g,
    '',
  );
  const hybrid = /%|[eE][+-]/.test(bare);

  if (dot < 0 && !hybrid) {
    // TASK 155 item 5: a canonical section (SSF parses it) only loses its scale commas when a
    // literal follows them — SSF scales `#,##0,` itself, but `#,##0,"K"` must be handed to it
    // pre-scaled as `#,##0"K"`.
    if (groupingValid)
      return scaleRun > 0 && toks.length > lastDig + 1 + scaleRun
        ? stripScale()
        : section;
    // Comma-only section with broken grouping: the trial merges ALL placeholders into one grouped
    // integer template — but only when nothing but placeholders and commas sits between the first
    // and the last placeholder. With a literal between them (e.g. `# "txt.",##0`) both engines
    // agree the literal splits the pattern, and SSF already matches there.
    const middle = toks.slice(firstDig, lastDig + 1);
    if (middle.some((t) => t.k === 'lit')) return section;
    const all = middle.filter((t) => t.k === 'dig');
    const required = all.filter((t) => t.d === '0').length;
    return asLiteral(
      lits(0, firstDig) +
        manualRender(required, true, 0) +
        lits(lastDig + 1 + scaleRun, toks.length),
    );
  }

  if (hybrid) return section; // percent / exponent codes keep their own engine path

  return rewriteDecimalSection(
    section,
    toks,
    dot,
    firstDig,
    lastDig,
    scaleRun,
    scaledAbs,
    stripScale,
    manualRender,
    asLiteral,
    lits,
  );
}
