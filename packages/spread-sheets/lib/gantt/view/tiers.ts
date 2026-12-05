/**
 * Timescale tier label formatting. Tier ticks are the calendar boundaries of the tier's unit; the
 * label text comes from `TimescaleTier.formatter` when set (a reference-compatible date-format string with the
 * documented `{!KEYWORD}` extensions, or a callback), otherwise from the built-in default of the
 * unit. The trial switches the day/week defaults to a wider style once the day column is wide
 * (zoomed): three-letter weekdays + `MM/dd` at the default zoom (46.4px/day), one-letter weekdays
 * + `yy MMM dd` at zoom 2.5 (80px/day) — both observed from the trial's rendering.
 */

export { formatTierDate, type TierFormatContext } from './tier-format.ts';
export {
  WEEKDAY_LABELS,
  WEEKDAY_ONE_LETTER,
  GANTT_ZOOMED_TIER_DAY_WIDTH,
} from './tier-names.ts';
export { defaultTierLabel, tierTickLabel } from './tier-labels.ts';
export { isTierTick, tierTickIndexes } from './tier-ticks.ts';
