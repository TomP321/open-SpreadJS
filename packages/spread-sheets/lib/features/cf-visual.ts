import type { ConditionalFormats } from './conditional-formatting.ts';
import { conditionalFormatsState } from './cf-collection-state.ts';
import { RuleType } from './cf-enums.ts';
import type { ScaleRule } from './cf-scale-rule.ts';
import type { DataBarRule } from './cf-data-bar-rule.ts';
import type { IconSetRule } from './cf-icon-set-rule.ts';
import type { CFRuleVisual } from './cf-visual-types.ts';
import { numericValues, scaleValue } from './cf-scale-statistics.ts';
import { colorScaleVisual } from './cf-visual-color-scale.ts';
import { dataBarVisual } from './cf-visual-data-bar.ts';
import { iconSetVisual } from './cf-visual-icon-set.ts';

export function conditionalVisualFor(
  this: ConditionalFormats,
  row: number,
  column: number,
  value: unknown,
): CFRuleVisual | null {
  const state = conditionalFormatsState(this);
  if (!state.rules.length || column < 0) return null;
  const matching = state.rules
    .filter((rule) => rule.contains(row, column))
    .sort((a, b) => a._priority() - b._priority());
  let visual: CFRuleVisual | null = null;
  for (const rule of matching) {
    const type = rule.ruleType();
    if (type === RuleType.twoScaleRule || type === RuleType.threeScaleRule) {
      // The rule discriminator selects the scale contract, including custom subclasses.
      const scale = rule as ScaleRule;
      const values = numericValues(state.sheet, scale.ranges());
      if (!values.length || typeof value !== 'number') continue;
      const min = scaleValue(
        state.sheet,
        scale,
        values,
        Number(scale.minType()),
        scale.minValue(),
        true,
      );
      const max = scaleValue(
        state.sheet,
        scale,
        values,
        Number(scale.maxType()),
        scale.maxValue(),
        false,
      );
      if (max === min) {
        visual = { ...(visual ?? {}), backColor: String(scale.minColor()) };
        continue;
      }
      visual = colorScaleVisual.call(
        this,
        type,
        scale,
        values,
        value,
        min,
        max,
        visual,
      );
    } else if (type === RuleType.dataBarRule) {
      // The rule discriminator selects the data-bar contract, including custom subclasses.
      const barRule = rule as DataBarRule;
      const values = numericValues(state.sheet, barRule.ranges());
      if (!values.length || typeof value !== 'number') continue;
      visual = dataBarVisual.call(this, barRule, values, value, visual);
    } else if (type === RuleType.iconSetRule) {
      // The rule discriminator selects the icon-set contract, including custom subclasses.
      const icon = rule as IconSetRule;
      const values = numericValues(state.sheet, icon.ranges());
      if (!values.length || typeof value !== 'number') continue;
      visual = iconSetVisual(icon, values, value, visual);
    }
    if (rule.stopIfTrue()) break;
  }
  return visual;
}
