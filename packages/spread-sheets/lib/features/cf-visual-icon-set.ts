import type { IconSetRule } from './cf-icon-set-rule.ts';
import { type CFRuleVisual } from './cf-visual-types.ts';
import type { IconCriterion } from './cf-icon-criterion.ts';
import { percentile } from './cf-scale-statistics.ts';

export function iconSetVisual(
  icon: IconSetRule,
  values: number[],
  value: number,
  visual: CFRuleVisual | null,
): CFRuleVisual {
  // No-argument accessors return arrays, not the fluent setter receiver.
  const criteria = icon.iconCriteria() as IconCriterion[];
  let index = 0;
  for (const criterion of criteria) {
    let threshold: number;
    // TASK 149: the trial stores criterion values as "=33"-style strings — strip the formula
    // prefix before numeric use.
    const rawThreshold = Number(String(criterion.iconValue).replace(/^=/, ''));
    if (criterion.iconValueType === 4)
      threshold =
        values[0]! +
        (rawThreshold / 100) * (values[values.length - 1]! - values[0]!);
    else if (criterion.iconValueType === 5)
      threshold = percentile(values, rawThreshold);
    else threshold = rawThreshold;
    if (
      criterion.isGreaterThanOrEqualTo ? value >= threshold : value > threshold
    )
      index++;
    else break;
  }
  // Only length is used; retain the raw getter result and its receiver.
  const infos = icon.icons() as {
    iconSetType: number | string;
    iconIndex: number;
  }[];
  if (icon.reverseIconOrder() === true) index = infos.length - 1 - index;
  visual = {
    ...(visual ?? {}),
    icon: {
      iconSetType: Number(icon.iconSetType()),
      iconIndex: index,
      iconOnly: icon.showIconOnly() === true,
    },
  };
  return visual;
}
