import { pad } from './tier-calendar.ts';
import { keyword } from './tier-keywords.ts';
import { MONTH_NAMES, MONTH_NAMES_SHORT } from './tier-names.ts';

export interface TierFormatContext {
  projectStart?: Date;
  projectFinish?: Date;
  project?: unknown;
}

/**
 * Formats a tier tick date with a reference-compatible date-format string: the date tokens `yyyy yy MMMM MMM
 * MM dd d HH H hh h ss` (`mm` stays the month, per the contract: minutes use `{!MINUTE}`), plus
 * every documented `{!...}` keyword; everything else is literal text.
 */
export function formatTierDate(
  date: Date,
  format: string,
  ctx: TierFormatContext = {},
): string {
  const h24 = date.getHours();
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const dateToken = (token: string): string => {
    switch (token) {
      case 'yyyy':
        return String(date.getFullYear());
      case 'yy':
        return pad(date.getFullYear() % 100);
      case 'MMMM':
        return MONTH_NAMES[date.getMonth()];
      case 'MMM':
        return MONTH_NAMES_SHORT[date.getMonth()];
      case 'MM':
      case 'mm':
        return pad(date.getMonth() + 1);
      case 'M':
        return String(date.getMonth() + 1);
      case 'dd':
        return pad(date.getDate());
      case 'd':
        return String(date.getDate());
      case 'HH':
        return pad(h24);
      case 'H':
        return String(h24);
      case 'hh':
        return pad(h12);
      case 'h':
        return String(h12);
      default:
        return pad(date.getSeconds());
    }
  };
  // One pass: a `{!KEYWORD(...)}` match is consumed whole so its substituted text (which may
  // contain letters like `H2`) is never re-read as a date token.
  return format.replace(
    /\{!([A-Z][A-Z0-9_]*)(?:\(([^)]*)\))?\}|yyyy|yy|MMMM|MMM|MM|dd|d|HH|H|hh|h|ss|mm|M|s/g,
    (whole: string, name?: string, args?: string) =>
      name === undefined
        ? dateToken(whole)
        : (keyword(name, args ?? '', date, ctx) ?? whole),
  );
}
