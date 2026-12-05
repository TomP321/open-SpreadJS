import {
  pad,
  dayOfYear,
  weekOfYear,
  thirdsOfMonth,
  unitCount,
} from './tier-calendar.ts';
import type { TierFormatContext } from './tier-format.ts';

export const keywordArgs = (raw: string): string[] =>
  raw.split(',').map((arg) => arg.trim().replace(/^["']|["']$/g, ''));

/** One `{!KEYWORD}` or `{!KEYWORD("a","b")}` substitution; `undefined` when the name is unknown. */
export const keyword = (
  name: string,
  rawArgs: string,
  date: Date,
  ctx: TierFormatContext,
): string | undefined => {
  const args = keywordArgs(rawArgs);
  const start = ctx.projectStart ?? ctx.projectFinish;
  const finish = ctx.projectFinish ?? ctx.projectStart;
  switch (name) {
    case 'YEAR_FROM_START':
      return start ? String(unitCount(1, date, start)) : undefined;
    case 'YEAR_FROM_END':
      return finish ? String(unitCount(1, date, finish)) : undefined;
    case 'HALF_YEAR':
      return args[date.getMonth() >= 6 ? 1 : 0];
    case 'HALF_YEAR_FROM_START':
      return start ? String(unitCount(2, date, start)) : undefined;
    case 'HALF_YEAR_FROM_END':
      return finish ? String(unitCount(2, date, finish)) : undefined;
    case 'QUARTER':
      return args[Math.floor(date.getMonth() / 3)];
    case 'QUARTER_FROM_START':
      return start ? String(unitCount(3, date, start)) : undefined;
    case 'QUARTER_FROM_END':
      return finish ? String(unitCount(3, date, finish)) : undefined;
    case 'MONTH_FROM_START':
      return start ? String(unitCount(4, date, start)) : undefined;
    case 'MONTH_FROM_END':
      return finish ? String(unitCount(4, date, finish)) : undefined;
    case 'THIRDS_OF_MONTH':
      return args[thirdsOfMonth(date)];
    case 'WEEK_OF_YEAR':
      return String(weekOfYear(date));
    case 'DAY_OF_WEEK':
      return args[date.getDay()];
    case 'WEEK_FROM_START':
      return start ? String(unitCount(6, date, start)) : undefined;
    case 'WEEK_FROM_END':
      return finish ? String(unitCount(6, date, finish)) : undefined;
    case 'DAY_OF_YEAR':
      return String(dayOfYear(date));
    case 'DAY_FROM_START':
      return start ? String(unitCount(7, date, start)) : undefined;
    case 'DAY_FROM_END':
      return finish ? String(unitCount(7, date, finish)) : undefined;
    case 'HOUR_FROM_START':
      return start ? String(unitCount(8, date, start)) : undefined;
    case 'HOUR_FROM_END':
      return finish ? String(unitCount(8, date, finish)) : undefined;
    case 'MINUTE':
      return pad(date.getMinutes());
    case 'MINUTE_FROM_START':
      return start ? String(unitCount(9, date, start)) : undefined;
    case 'MINUTE_FROM_END':
      return finish ? String(unitCount(9, date, finish)) : undefined;
    default:
      return undefined;
  }
};
