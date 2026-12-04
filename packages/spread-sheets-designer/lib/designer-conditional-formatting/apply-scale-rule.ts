import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { conditionFormatsOf } from '../core-internals.ts';
import { cfEnums } from './rule-access.ts';

/** Applies the value-based rule chosen in the full formatting rule dialog. */
export function applyScaleRule(designer: Designer, data: DialogData, formats: ReturnType<typeof conditionFormatsOf>, style: unknown, ranges: unknown[], num: (key: string, fallback: number) => number, scaleValue: (text: unknown) => unknown): void {
  const kind = String(data.valueFormat ?? '2-Color Scale');
  if (kind === 'Data Bar') {
    const bar = formats.addDataBarRule?.(num('minType', 5), scaleValue(data.minValue), num('maxType', 7), scaleValue(data.maxValue), String(data.barColor ?? 'rgb(99, 142, 198)'), ranges) as unknown as Record<string, ((v?: unknown) => unknown) | undefined> | undefined;
    bar?.gradient?.(data.barGradient === undefined ? false : !!data.barGradient);
    bar?.borderColor?.(String(data.barBorderColor ?? 'rgb(0, 0, 0)'));
    bar?.axisColor?.(String(data.barAxisColor ?? '#000'));
    bar?.negativeBorderColor?.(String(data.barNegativeBorderColor ?? '#000'));
    bar?.negativeFillColor?.(String(data.barNegativeFillColor ?? '#F00'));
    bar?.useNegativeFillColor?.(data.barUseNegativeFillColor === undefined ? false : !!data.barUseNegativeFillColor);
  } else if (kind === '3-Color Scale') {
    const scale = formats.add3ScaleRule?.(num('minType', 1), scaleValue(data.minValue), String(data.minColor ?? '#F00'), num('midType', 4), scaleValue(data.midValue ?? '50'), String(data.midColor ?? '#FF0'), num('maxType', 2), scaleValue(data.maxValue), String(data.maxColor ?? '#080'), ranges) as { midValue?: (v?: unknown) => unknown } | undefined;
    /* TASK 149b (official probe cf-new-scale/3color, both paths): the trial's dialog ASSIGNS the
     * midpoint value through the setter, so it serializes (`midValue:"50"`); the API
     * `add3ScaleRule(…, 50, …)` constructor argument stays un-serialized (TASK 134). */
    scale?.midValue?.(scaleValue(data.midValue ?? '50'));
  } else if (kind === '2-Color Scale' || kind === 'Color Scale') {
    formats.add2ScaleRule?.(num('minType', 1), scaleValue(data.minValue), String(data.minColor ?? '#F00'), num('maxType', 2), scaleValue(data.maxValue), String(data.maxColor ?? '#080'), ranges);
  } else if (kind === 'Icon Sets' || kind === 'Icon Set') {
    const icons = formats.addIconSetRule?.(num('iconSetType', 0), ranges) as { iconCriteria?: (v?: unknown) => unknown[] } | undefined;
    /* TASK 149b (official probe cf-new-scale/icons + TASK 134 batt5, both paths): the API keeps
     * numeric default criteria (33/67); the trial's dialog passes its widget values as FORMULA
     * strings (`iconValue:"=33"`). Re-commit the rule's own defaults in that form. */
    if (icons?.iconCriteria) {
      const criterionCtor = cfEnums(designer).IconCriterion as new (gte: boolean, valueType: number, value: unknown) => unknown;
      const current = icons.iconCriteria();
      icons.iconCriteria(current.map((c) => new criterionCtor((c as { isGreaterThanOrEqualTo: boolean }).isGreaterThanOrEqualTo, (c as { iconValueType: number }).iconValueType, `=${String((c as { iconValue: unknown }).iconValue)}`)));
    }
  } else if (kind === 'Sparkline') {
    throw new Error('Sparkline formatting rules need the extended sparkline add-on.');
  } else {
    // "Format all cells based on their values" + Style formats every cell:
    // the always-true formula rule is the public way to express that.
    formats.addFormulaRule?.('TRUE', style, ranges);
  }
}
