import type { ScaleRule } from './cf-scale-rule.ts';
import { type JsonRecord } from '../serialization.ts';
import { scaleRuleState } from './cf-scale-state.ts';
import { rangesToJSON, RuleType } from './cf-base.ts';

export function writeScaleRuleJSON(
  this: ScaleRule,
  result: JsonRecord,
): JsonRecord {
  const state = scaleRuleState(this);
  // TASK 134 (battery 5b `scale*.json`): scale rules write `ranges` first, then the min/max
  // triplets, then the mid pair for 3-scale rules (`midValue` is never stored), then priority.
  result.ranges = rangesToJSON(state.rangesValue);
  result.minType = this.minTypeValue;
  // TASK 140 (battery key colorScaleGw + t135 colorScale*): the trial writes the scale
  // `*Value` members ONLY when explicitly assigned — the ribbon color-scale presets carry
  // types + colours alone, so an unset value must not serialize as 0.
  if (state._minValueSet) result.minValue = this.minValueValue;
  if (this.minColorValue !== null && this.minColorValue !== undefined)
    result.minColor = this.minColorValue;
  result.maxType = this.maxTypeValue;
  if (state._maxValueSet) result.maxValue = this.maxValueValue;
  if (this.maxColorValue !== null && this.maxColorValue !== undefined)
    result.maxColor = this.maxColorValue;
  if (state.ruleTypeValue === RuleType.threeScaleRule) {
    result.midType = this.midTypeValue;
    // TASK 149 (ex/cf-new-scale-3color-ok, official): the dialog always assigns the midpoint value
    // ("50"), so it serializes when set (the preset path leaves it unset, TASK 140).
    if (state._midValueSet) result.midValue = this.midValueValue;
    if (this.midColorValue !== null && this.midColorValue !== undefined)
      result.midColor = this.midColorValue;
  }
  // Battery 5 `cfJSON`: scale rules carry `priority` at the END (after the color triplets).
  state.writePriorityStop(result);
  delete result.style;
  return result;
}

export function readScaleRuleJSON(this: ScaleRule, json: JsonRecord): void {
  const state = scaleRuleState(this);
  // Restore raw operands and null sentinels verbatim; public scale fields remain non-null typed.
  if (json.minType !== undefined)
    this.minTypeValue =
      json.minType === null
        ? (null as unknown as number)
        : Number(json.minType);
  if (json.minValue !== undefined) {
    this.minValueValue = json.minValue as number | string;
    state._minValueSet = true;
  }
  if (json.minColor !== undefined)
    this.minColorValue =
      json.minColor === null
        ? (null as unknown as string)
        : String(json.minColor);
  if (json.midType !== undefined)
    this.midTypeValue =
      json.midType === null
        ? (null as unknown as number)
        : Number(json.midType);
  if (json.midValue !== undefined) {
    this.midValueValue = json.midValue as number | string;
    state._midValueSet = true;
  }
  if (json.midColor !== undefined)
    this.midColorValue =
      json.midColor === null
        ? (null as unknown as string)
        : String(json.midColor);
  if (json.maxType !== undefined)
    this.maxTypeValue =
      json.maxType === null
        ? (null as unknown as number)
        : Number(json.maxType);
  if (json.maxValue !== undefined) {
    this.maxValueValue = json.maxValue as number | string;
    state._maxValueSet = true;
  }
  if (json.maxColor !== undefined)
    this.maxColorValue =
      json.maxColor === null
        ? (null as unknown as string)
        : String(json.maxColor);
}
