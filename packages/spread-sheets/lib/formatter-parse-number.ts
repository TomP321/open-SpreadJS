import type { FormatterState } from './formatter-state.ts';
import type { CultureInfo } from './culture.ts';

export const parseNumberMethods = {
  parseNumber(
    this: FormatterState,
    input: string,
    culture: CultureInfo,
    editorMode = true,
  ): number | null {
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
      if (
        [...symbols].some((symbol) => symbol && trimmed0.includes(symbol)) &&
        ![...symbols].some((symbol) => symbol && pattern.includes(symbol))
      )
        return null;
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
    if (
      group &&
      !groupEsc.includes('\\/') &&
      core.includes(group) &&
      !core.includes('/') &&
      !new RegExp(
        `^[+-]?(?:(?:\\d+|\\d{1,3}(?:${groupEsc}\\d{3})+)(?:${decimalEsc}\\d*)?|${decimalEsc}\\d+)(?:[eE][+-]?\\d+)?$`,
      ).test(core)
    )
      return null;
    let norm = core;
    if (group) norm = norm.split(group).join(''); // drop while unambiguous, THEN fold the decimal separator
    if (decimal !== '.') norm = norm.split(decimal).join('.');
    text = norm.trim();
    const fraction = text.match(/^(-?\d+\s+)?(\d+)\/(\d+)$/);
    if (fraction && /\?\s*\//.test(this.pattern)) {
      const integer = Number(fraction[1] ?? 0),
        denominator = Number(fraction[3]);
      if (!denominator) return null;
      return (
        (integer < 0 ? -1 : 1) *
        (Math.abs(integer) + Number(fraction[2]) / denominator)
      );
    }
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text))
      return null;
    const result = (Number(text) * (negative ? -1 : 1)) / (percent ? 100 : 1);
    return Number.isFinite(result) ? result : null;
  },
};
