import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import { conditionFormatsOf } from '../core-internals.ts';
import { cfEnums } from './rule-access.ts';

interface DataBarOptions {
  gradient?(value: boolean): unknown;
  borderColor?(value: string): unknown;
  axisColor?(value: string): unknown;
  negativeBorderColor?(value: string): unknown;
  negativeFillColor?(value: string): unknown;
  useNegativeFillColor?(value: boolean): unknown;
}

interface IconCriterionView {
  isGreaterThanOrEqualTo: boolean;
  iconValueType: number;
  iconValue: unknown;
}

/** Applies the value-based rule chosen in the full formatting rule dialog. */
export function applyScaleRule(
  designer: Designer,
  data: DialogData,
  formats: ReturnType<typeof conditionFormatsOf>,
  style: unknown,
  ranges: unknown[],
  num: (key: string, fallback: number) => number,
  scaleValue: (text: unknown) => unknown,
): void {
  const kind = String(data.valueFormat ?? '2-Color Scale');
  switch (kind) {
    case 'Data Bar': {
      // Data-bar option setters are implemented by the core but omitted from the contract.
      const bar = formats.addDataBarRule?.(
        num('minType', 5),
        scaleValue(data.minValue),
        num('maxType', 7),
        scaleValue(data.maxValue),
        String(data.barColor ?? 'rgb(99, 142, 198)'),
        ranges,
      ) as DataBarOptions | undefined;
      bar?.gradient?.(
        data.barGradient === undefined ? false : !!data.barGradient,
      );
      bar?.borderColor?.(String(data.barBorderColor ?? 'rgb(0, 0, 0)'));
      bar?.axisColor?.(String(data.barAxisColor ?? '#000'));
      bar?.negativeBorderColor?.(String(data.barNegativeBorderColor ?? '#000'));
      bar?.negativeFillColor?.(String(data.barNegativeFillColor ?? '#F00'));
      bar?.useNegativeFillColor?.(
        data.barUseNegativeFillColor === undefined
          ? false
          : !!data.barUseNegativeFillColor,
      );
      break;
    }
    case '3-Color Scale': {
      // The concrete scale rule exposes the optional midpoint setter.
      const scale = formats.add3ScaleRule?.(
        num('minType', 1),
        scaleValue(data.minValue),
        String(data.minColor ?? '#F00'),
        num('midType', 4),
        scaleValue(data.midValue ?? '50'),
        String(data.midColor ?? '#FF0'),
        num('maxType', 2),
        scaleValue(data.maxValue),
        String(data.maxColor ?? '#080'),
        ranges,
      ) as { midValue?: (v?: unknown) => unknown } | undefined;
      /* TASK 149b (official probe cf-new-scale/3color, both paths): the trial's dialog ASSIGNS the
       * midpoint value through the setter, so it serializes (`midValue:"50"`); the API
       * `add3ScaleRule(…, 50, …)` constructor argument stays un-serialized (TASK 134). */
      scale?.midValue?.(scaleValue(data.midValue ?? '50'));
      break;
    }
    case '2-Color Scale':
    case 'Color Scale': {
      formats.add2ScaleRule?.(
        num('minType', 1),
        scaleValue(data.minValue),
        String(data.minColor ?? '#F00'),
        num('maxType', 2),
        scaleValue(data.maxValue),
        String(data.maxColor ?? '#080'),
        ranges,
      );
      break;
    }
    case 'Icon Sets':
    case 'Icon Set': {
      // The concrete icon rule exposes the criteria getter/setter.
      const icons = formats.addIconSetRule?.(num('iconSetType', 0), ranges) as
        { iconCriteria?: (v?: unknown) => IconCriterionView[] } | undefined;
      /* TASK 149b (official probe cf-new-scale/icons + TASK 134 batt5, both paths): the API keeps
       * numeric default criteria (33/67); the trial's dialog passes its widget values as FORMULA
       * strings (`iconValue:"=33"`). Re-commit the rule's own defaults in that form. */
      if (icons?.iconCriteria) {
        // The runtime namespace provides the icon criterion constructor and records.
        const criterionCtor = cfEnums(designer).IconCriterion as new (
          gte: boolean,
          valueType: number,
          value: unknown,
        ) => unknown;
        const current = icons.iconCriteria();
        icons.iconCriteria(
          current.map(
            (criterion) =>
              new criterionCtor(
                criterion.isGreaterThanOrEqualTo,
                criterion.iconValueType,
                `=${String(criterion.iconValue)}`,
              ),
          ),
        );
      }
      break;
    }
    case 'Sparkline': {
      throw new Error(
        'Sparkline formatting rules need the extended sparkline add-on.',
      );
    }
    default: {
      // "Format all cells based on their values" + Style formats every cell:
      // the always-true formula rule is the public way to express that.
      formats.addFormulaRule?.('TRUE', style, ranges);
      break;
    }
  }
}
