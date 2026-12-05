import type { DataBarRule } from './cf-data-bar-rule.ts';
import { type JsonRecord } from '../serialization.ts';
import { dataBarRuleState } from './cf-data-bar-state.ts';
import { ScaleType } from './cf-base.ts';

export function writeDataBarJSON(
  this: DataBarRule,
  base: JsonRecord,
): JsonRecord {
  const state = dataBarRuleState(this);
  const ranges = base.ranges;
  delete base.ranges;
  delete base.minType;
  delete base.minValue;
  delete base.minColor;
  delete base.maxType;
  delete base.maxValue;
  delete base.maxColor;
  const result: JsonRecord = { ruleType: base.ruleType };
  if (base.style) result.style = base.style;
  result.ranges = ranges;
  result.color = this.colorValue;
  // TASK 149b (official probes BOTH paths): the API `addDataBarRule(automin, 0, automax, 0, …)`
  // writes `minValue`/`maxValue` even for automatic bounds (they were given — TASK 134
  // `barAuto.json`), while the DIALOG with untouched Min/Max Type/Value stores neither its type
  // nor its value (probe ex/cf-new-scale databar-ok). So the VALUE follows the "explicitly
  // assigned" flag (as in ScaleRule.toJSON, TASK 140) and the TYPE stays value-based: automatic
  // spellings are not written.
  if (
    this.minTypeValue !== ScaleType.automin &&
    this.minTypeValue !== ScaleType.lowestValue
  )
    result.minType = this.minTypeValue;
  if (state._minValueSet) result.minValue = this.minValueValue;
  if (
    this.maxTypeValue !== ScaleType.automax &&
    this.maxTypeValue !== ScaleType.highestValue
  )
    result.maxType = this.maxTypeValue;
  if (state._maxValueSet) result.maxValue = this.maxValueValue;
  if (state.priorityValue !== undefined && state.priorityValue !== 1)
    result.priority = this._priority();
  if (state.stopValue) result.stopIfTrue = true;
  if (this.minColorValue) result.minColor = this.minColorValue;
  if (this.maxColorValue) result.maxColor = this.maxColorValue;
  if (this.gradientValue === false) result.gradient = false;
  if (this.showBarOnlyValue) result.showBarOnly = true;
  // TASK 149 (ex/cf-new-scale-databar-ok, official): the trial stores borderColor and
  // negativeBorderColor WITHOUT their enable flags, and useNegativeFillColor explicitly.
  if (this.showBorderValue) result.showBorder = true;
  if (this.borderColorValue) result.borderColor = this.borderColorValue;
  if (this.negativeFillColorValue)
    result.negativeFillColor = this.negativeFillColorValue;
  if (this.useNegativeBorderColorValue) result.useNegativeBorderColor = true;
  if (this.negativeBorderColorValue)
    result.negativeBorderColor = this.negativeBorderColorValue;
  if (this.useNegativeFillColorValue !== undefined)
    result.useNegativeFillColor = this.useNegativeFillColorValue;
  if (this.axisColorValue) result.axisColor = this.axisColorValue;
  if (this.axisPositionValue) result.axisPosition = this.axisPositionValue;
  if (this.directionValue) result.dataBarDirection = this.directionValue;
  return result;
}

export function readDataBarJSON(this: DataBarRule, json: JsonRecord): void {
  if (json.color !== undefined) this.colorValue = String(json.color);
  if (json.gradient !== undefined) this.gradientValue = !!json.gradient;
  if (json.showBarOnly !== undefined)
    this.showBarOnlyValue = !!json.showBarOnly;
  if (json.showBorder !== undefined) this.showBorderValue = !!json.showBorder;
  if (json.borderColor !== undefined)
    this.borderColorValue = String(json.borderColor);
  if (json.negativeFillColor !== undefined)
    this.negativeFillColorValue = String(json.negativeFillColor);
  if (json.useNegativeFillColor !== undefined)
    this.useNegativeFillColorValue = !!json.useNegativeFillColor;
  if (json.negativeBorderColor !== undefined)
    this.negativeBorderColorValue = String(json.negativeBorderColor);
  if (json.useNegativeBorderColor !== undefined)
    this.useNegativeBorderColorValue = !!json.useNegativeBorderColor;
  if (json.axisColor !== undefined)
    this.axisColorValue = String(json.axisColor);
  if (json.axisPosition !== undefined)
    this.axisPositionValue = Number(json.axisPosition);
  if (json.dataBarDirection !== undefined)
    this.directionValue = Number(json.dataBarDirection);
}
