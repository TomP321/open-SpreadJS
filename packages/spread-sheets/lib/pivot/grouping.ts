/**
 * Pivot field grouping (TASK 42 item 1).
 * Date grouping creates a derived `<Unit> (Origin)` field (years / quarters /
 * months / days) with calendar buckets plus the `<start` / `>end` boundary
 * groups; number grouping buckets the origin field in place (`start..` step
 * `by`, boundary groups `<start` and `>(end+1)`); text grouping maps items to
 * named groups (items without a group form their own one).
 * The functions here are pure: they compute the derived column values, the
 * display item lists and the `fieldGroup` JSON blocks the trial stores in the
 * pivot cache. `<`/`>` inside stored group labels are HTML-escaped, exactly
 * like the trial JSON.
 */
import {} from './types.ts';
export type {
  DateGroupSpec,
  NumberGroupSpec,
  TextGroupSpec,
  DerivedColumn,
} from './grouping-model.ts';
export { dateGroupName } from './grouping-date-utils.ts';
export { buildDateGroups } from './grouping-date.ts';
export { buildNumberGroups } from './grouping-number.ts';
export { buildTextGroups } from './grouping-text.ts';
