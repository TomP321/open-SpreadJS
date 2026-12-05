import type { ConditionalFormats } from './conditional-formatting.ts';
import type { DataBarRule } from './cf-data-bar-rule.ts';
import { type CFRuleVisual } from './cf-visual-types.ts';
import { conditionalFormatsState } from './cf-collection-state.ts';
import { scaleValue } from './cf-scale-statistics.ts';

export function dataBarVisual(
  this: ConditionalFormats,
  barRule: DataBarRule,
  values: number[],
  value: number,
  visual: CFRuleVisual | null,
): CFRuleVisual {
  const state = conditionalFormatsState(this);
  const min = scaleValue(
    state.sheet,
    barRule,
    values,
    Number(barRule.minType()),
    Number(barRule.minValue()),
    true,
  );
  const max = scaleValue(
    state.sheet,
    barRule,
    values,
    Number(barRule.maxType()),
    Number(barRule.maxValue()),
    false,
  );
  const span = max - min;
  const fraction =
    span === 0 ? 1 : Math.max(0, Math.min(1, (value - min) / span));
  // Trial behaviour (task 56, `.probe/t56` scans of the official data bars): a scale that
  // reaches negative values anchors the bars at zero, splits the cell at the zero position
  // and grows every bar from that axis; a scale without negatives anchors at `min` and
  // paints no axis line. `axisPosition.cellMidPoint` pins the axis to the cell centre.
  const anchored = min < 0;
  const anchor = anchored ? 0 : min;
  const signed = span === 0 ? 1 : (value - anchor) / span;
  const midpoint = Number(barRule.axisPosition()) === 1;
  let axis = 0;
  if (midpoint) axis = 0.5;
  else if (anchored) axis = Math.max(0, Math.min(1, -min / span));
  const negative = signed < 0;
  visual = {
    ...(visual ?? {}),
    bar: {
      fraction,
      signed,
      axis,
      axisVisible: anchored,
      negative,
      color: String(barRule.color()),
      gradient: barRule.gradient() !== false,
      showBorder: barRule.showBorder() === true,
      // No-argument color getters return the raw color, not a fluent setter receiver.
      borderColor: barRule.borderColor() as string | undefined,
      negativeColor: barRule.useNegativeFillColor()
        ? String(barRule.negativeFillColor() ?? '#ff0000')
        : '#ff0000',
      // Keep the same raw getter fallback; coercing it would change unset colors.
      negativeBorderColor: barRule.useNegativeBorderColor()
        ? String(barRule.negativeBorderColor() ?? barRule.borderColor() ?? '')
        : (barRule.borderColor() as string | undefined),
      axisColor: String(barRule.axisColor() ?? 'black'),
      barOnly: barRule.showBarOnly() === true,
      rightToLeft: Number(barRule.dataBarDirection()) === 1,
      axisPosition: Number(barRule.axisPosition()),
    },
  };
  return visual;
}
