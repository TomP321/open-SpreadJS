import type { FormatterState } from './formatter-state.ts';
import { CultureInfo, CultureManager } from './culture.ts';

export const localizationMethods = {
  culture(this: FormatterState): CultureInfo {
    // TASK 115 probe on the trial: a locale tag inside the format code (`[$-410]`) does NOT
    // switch the separators when the matching language pack is not active — the trial keeps
    // the running culture's separators. Only the running culture (set via CultureManager or
    // the Designer) localises numbers.
    return (
      CultureManager.getCultureInfo(
        this.cultureName ?? CultureManager.culture(),
      ) ?? CultureManager.getCultureInfo('en-us')
    );
  },
  localizeNumber(
    this: FormatterState,
    text: string,
    culture: CultureInfo,
    section: string,
    numericGeneral = false,
  ): string {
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
      text
        .slice(first, last + 1)
        .replace(/[.,]/g, (c) => (c === '.' ? decimal : group)) +
      text.slice(last + 1)
    );
  },
  localizeDate(
    this: FormatterState,
    text: string,
    culture: CultureInfo,
  ): string {
    const en = CultureManager.getCultureInfo('en-us').DateTimeFormat,
      local = culture.DateTimeFormat;
    const replacements = new Map<string, string>();
    // Preserve literal keys so TypeScript can index DateTimeFormat without a broad string index.
    for (const key of [
      'monthNames',
      'abbreviatedMonthNames',
      'dayNames',
      'abbreviatedDayNames',
    ] as const) {
      en[key]?.forEach((word, i) => {
        if (word && local[key]?.[i]) replacements.set(word, local[key]![i]);
      });
    }
    if (local.amDesignator) replacements.set('AM', local.amDesignator);
    if (local.pmDesignator) replacements.set('PM', local.pmDesignator);
    return text.replace(/[A-Za-z]+/g, (word) => replacements.get(word) ?? word);
  },
  content(
    this: FormatterState,
    text: string,
    culture: CultureInfo,
  ): { type: string; value: string }[] {
    const decimal = culture.NumberFormat.numberDecimalSeparator ?? '.',
      group = culture.NumberFormat.numberGroupSeparator ?? ',';
    const tokens: { type: string; value: string }[] = [];
    for (const value of text.match(/\d+|[^\d]/g) ?? []) {
      let type: string;
      switch (true) {
        case /^\d/.test(value):
          type = 'number';
          break;
        case value === decimal:
          type = 'decimalSeparator';
          break;
        case value === group:
          type = 'groupSeparator';
          break;
        default:
          type = 'text';
      }
      const last = tokens.at(-1);
      if (type === 'text' && last?.type === type) last.value += value;
      else tokens.push({ type, value });
    }
    return tokens;
  },
};
