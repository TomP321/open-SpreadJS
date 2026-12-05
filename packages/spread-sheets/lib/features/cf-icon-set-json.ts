import type { IconSetRule } from './cf-icon-set-rule.ts';
import { type JsonRecord } from '../serialization.ts';
import { iconSetRuleState } from './cf-icon-set-state.ts';
import { IconCriterion } from './cf-icon-criterion.ts';

export function writeIconSetJSON(
  this: IconSetRule,
  base: JsonRecord,
): JsonRecord {
  const state = iconSetRuleState(this);
  const ranges = base.ranges;
  delete base.ranges;
  delete base.minType;
  delete base.minValue;
  delete base.minColor;
  delete base.maxType;
  delete base.maxValue;
  delete base.maxColor;
  delete base.priority;
  delete base.stopIfTrue;
  const result: JsonRecord = { ruleType: base.ruleType };
  if (base.style) result.style = base.style;
  result.ranges = ranges;
  if (this.iconSet) result.iconSetType = this.iconSet;
  result.iconCriteria = this.criteria.map((criterion) => criterion.toJSON());
  result.icons = this.iconInfos.map((info) => ({
    iconSetType: info.iconSetType,
    iconIndex: info.iconIndex,
  }));
  if (state.priorityValue !== undefined && state.priorityValue !== 1)
    result.priority = this._priority();
  if (state.stopValue) result.stopIfTrue = true;
  if (this.reverse) result.reverseIconOrder = true;
  if (this.iconOnly) result.showIconOnly = true;
  return result;
}

export function readIconSetJSON(this: IconSetRule, json: JsonRecord): void {
  const state = iconSetRuleState(this);
  // TASK 115: restore the icon set itself (numeric enum or name) — imported XLSX layouts carry
  // `iconSetType`, and without it the rule fell back to 3Arrows/0 and resetCriteria lost the
  // threshold values read below.
  if (json.iconSetType !== undefined) {
    const set =
      typeof json.iconSetType === 'number'
        ? json.iconSetType
        : String(json.iconSetType);
    if (set !== this.iconSet) {
      this.iconSet = set;
      state.resetCriteria();
    }
  }
  if (json.iconCriteria !== undefined) {
    // Import supplies criterion records; retain the existing map dispatch and raw value handling.
    this.criteria = (json.iconCriteria as JsonRecord[]).map(
      (raw) =>
        new IconCriterion(
          !!raw.isGreaterThanOrEqualTo,
          Number(raw.iconValueType),
          raw.iconValue ?? raw.value,
        ),
    );
  }
  if (json.icons !== undefined) {
    // Import supplies icon records; preserve the existing map dispatch (no new normalization).
    this.iconInfos = (json.icons as JsonRecord[]).map((raw) => ({
      iconSetType: Number(raw.iconSetType),
      iconIndex: Number(raw.iconIndex),
    }));
    this.iconSet = this.iconInfos[0]?.iconSetType ?? this.iconSet;
  }
  if (json.reverseIconOrder !== undefined)
    this.reverse = !!json.reverseIconOrder;
  else if (json.reverse !== undefined) this.reverse = !!json.reverse;
  if (json.showIconOnly !== undefined) this.iconOnly = !!json.showIconOnly;
}
