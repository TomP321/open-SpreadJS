import {
  DATE_TYPE_FORMATS,
  TIME_TYPE_FORMATS,
  FRACTION_TYPE_FORMATS,
  SPECIAL_TYPE_FORMATS,
  type NumberOptions,
} from './number-format-data.ts';
import { CURRENCY_TOKEN, LOCALE_ID } from './number-format-tokens.ts';

/** The formatter the trial writes for the current Number-tab state (undefined = General). */
export function numberFormatterFor(
  category: string,
  o: NumberOptions,
): string | undefined {
  const d = Math.min(30, Math.max(0, Math.round(Number(o.decimals ?? 2))));
  const dp = d > 0 ? `.${'0'.repeat(d)}` : '';
  const neg = Math.min(3, Math.max(0, Number(o.negative ?? 0)));
  const locale = LOCALE_ID[Number(o.locale ?? 0)] ?? '409';
  // Trial behaviour for the "Negative numbers" list (probed 2026-11, .probe/t111):
  // 0 writes no section, 1 appends a signless [Red] section, 2/3 pad the positive
  // section with `_)` and wrap the negative one in parentheses (3 also [Red]).
  const negativeSection = (positive: string): string => {
    if (neg === 0) return positive;
    if (neg === 1) return `${positive};[Red]${positive}`;
    return `${positive}_);${neg === 3 ? '[Red]' : ''}(${positive})`;
  };
  switch (category) {
    case 'General':
      return undefined;
    case 'Text':
      return '@';
    case 'Number': {
      const pos = `${o.separator ? '#,##0' : '0'}${dp}`;
      return negativeSection(pos);
    }
    case 'Percentage':
      return d > 0 ? `0${dp}%` : '0%';
    case 'Scientific':
      return `0${dp}E+00`;
    case 'Currency': {
      const sym = CURRENCY_TOKEN[o.symbol ?? 1] ?? '[$$-409]';
      const pos = `${sym}#,##0${dp}`;
      return negativeSection(pos);
    }
    case 'Accounting': {
      const sym = CURRENCY_TOKEN[o.symbol ?? 1] ?? '[$$-409]';
      if (!sym) return `_(* #,##0${dp}_);_(* (#,##0${dp});_(* "-"??_);_(@_)`;
      return `_(${sym}* #,##0${dp}_);_(${sym}* (#,##0${dp});_(${sym}* "-"??_);_(@_)`;
    }
    case 'Date':
      return DATE_TYPE_FORMATS[
        Math.min(DATE_TYPE_FORMATS.length - 1, Math.max(0, Number(o.type ?? 0)))
      ];
    case 'Time':
      return `[$-${locale}]${TIME_TYPE_FORMATS[Math.min(TIME_TYPE_FORMATS.length - 1, Math.max(0, Number(o.type ?? 0)))]}`;
    case 'Fraction':
      return FRACTION_TYPE_FORMATS[
        Math.min(
          FRACTION_TYPE_FORMATS.length - 1,
          Math.max(0, Number(o.type ?? 0)),
        )
      ];
    case 'Special':
      return SPECIAL_TYPE_FORMATS[
        Math.min(
          SPECIAL_TYPE_FORMATS.length - 1,
          Math.max(0, Number(o.type ?? 0)),
        )
      ];
    default:
      return undefined;
  }
}
