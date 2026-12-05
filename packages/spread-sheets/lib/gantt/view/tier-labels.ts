import type { TimescaleTier } from '../appearance.ts';
import { pad } from './tier-calendar.ts';
import { formatTierDate, type TierFormatContext } from './tier-format.ts';
import {
  MONTH_NAMES_SHORT,
  WEEKDAY_LABELS,
  WEEKDAY_ONE_LETTER,
  GANTT_ZOOMED_TIER_DAY_WIDTH,
} from './tier-names.ts';

/** The unit's built-in label when `TimescaleTier.formatter` is not set. */
export function defaultTierLabel(
  date: Date,
  unit: number | undefined,
  dayWidth: number,
): string {
  const zoomed = dayWidth >= GANTT_ZOOMED_TIER_DAY_WIDTH;
  switch (unit) {
    case 1:
      return String(date.getFullYear());
    case 2:
      return `${date.getMonth() >= 6 ? 'H2' : 'H1'} ${String(date.getFullYear())}`;
    case 3:
      return `Q${Math.floor(date.getMonth() / 3) + 1} ${String(date.getFullYear())}`;
    case 4:
      return `${MONTH_NAMES_SHORT[date.getMonth()]} ${pad(date.getFullYear() % 100)}`;
    case 5:
      return `${MONTH_NAMES_SHORT[date.getMonth()]} ${pad(date.getDate())}`;
    case 6:
      return zoomed
        ? `${pad(date.getFullYear() % 100)} ${MONTH_NAMES_SHORT[date.getMonth()]} ${pad(date.getDate())}`
        : `${pad(date.getMonth() + 1)}/${pad(date.getDate())}`;
    case 7:
      return zoomed
        ? WEEKDAY_ONE_LETTER[date.getDay()]
        : WEEKDAY_LABELS[date.getDay()];
    case 8:
      return `${pad(date.getHours())}:00`;
    default:
      return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
}

/** A tier tick's label: the tier's formatter (string or callback) when set, else the unit default. */
export function tierTickLabel(
  date: Date,
  tier: TimescaleTier,
  dayWidth: number,
  ctx: TierFormatContext = {},
): string {
  if (typeof tier.formatter === 'function')
    return String(tier.formatter(date, ctx.project ?? null) ?? '');
  if (typeof tier.formatter === 'string' && tier.formatter.length > 0)
    return formatTierDate(date, tier.formatter, ctx);
  return defaultTierLabel(date, tier.unit, dayWidth);
}
