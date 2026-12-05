/** Shared base class and helpers for conditional-formatting rules. */
export { Condition } from './conditions.ts';
export { CF, RuleType, ScaleType } from './cf-enums.ts';
export {
  rangesToJSON,
  rangesFromJSON,
  styleOrUndefined,
} from './cf-range-json.ts';
export { shiftRangeOnAxis } from './cf-range-shift.ts';
export { ConditionRuleBase } from './cf-rule-base.ts';
