import { obj, numCall, call } from './rule-access.ts';
import { T } from '../dialogs/t.ts';

/** The rule descriptions of the manager's Type column, like the trial's phrasing
 *  (measured on the official Rules Manager: "Cell value between 5 and 10", "Top 2",
 *  "Above Average", "Duplicate Values", "Unique Values", "Formula: =A1>1"). */
export function conditionalRuleDescription(
  rule: unknown,
  ruleTypes: Record<string, number>,
): { description: string; kind: string; style?: Record<string, unknown> } {
  const view = obj(rule);
  const type = numCall(view, 'ruleType', -1);
  const styleRecord = (): Record<string, unknown> | undefined => {
    const style = call(view, 'style');
    return style && typeof style === 'object' ? { ...style } : undefined;
  };
  const is = (name: string): boolean => type === Number(ruleTypes[name]);
  if (is('cellValueRule')) {
    const op = numCall(view, 'operator', 6);
    // ComparisonOperators: equalsTo 0, notEqualsTo 1, greaterThan 2, greaterThanOrEqualsTo 3,
    // lessThan 4, lessThanOrEqualsTo 5, between 6, notBetween 7.
    const symbols: Record<number, string> = {
      0: '=',
      1: '<>',
      2: '>',
      3: '>=',
      4: '<',
      5: '<=',
    };
    const v1 = call(view, 'value1');
    const v2 = call(view, 'value2');
    let phrase: string;
    switch (op) {
      case 6:
        phrase = T('betweenValues', 'between {0} and {1}')
          .replace('{0}', String(v1 ?? ''))
          .replace('{1}', String(v2 ?? ''));
        break;
      case 7:
        phrase = T('notBetweenValues', 'not between {0} and {1}')
          .replace('{0}', String(v1 ?? ''))
          .replace('{1}', String(v2 ?? ''));
        break;
      default:
        phrase = `${symbols[op] ?? ''} ${String(v1 ?? '')}`;
        break;
    }
    return {
      description: T('cellValuePrefix', 'Cell value {0}')
        .replace('{0}', phrase)
        .trim(),
      kind: 'cellValue',
      style: styleRecord(),
    };
  }
  if (is('top10Rule'))
    return {
      description: `${Number(call(view, 'type') ?? 0) === 1 ? T('bottomWord', 'Bottom') : T('topWord', 'Top')} ${String(call(view, 'rank') ?? 10)}`,
      kind: 'top10',
      style: styleRecord(),
    };
  if (is('averageRule')) {
    const types = [
      T('aboveAverageRule', 'Above Average'),
      T('belowAverageRule', 'Below Average'),
      T('aboveOrEqualAverage', 'Above or Equal Average'),
      T('belowOrEqualAverage', 'Below or Equal Average'),
      T('std1Above', '1 Std Deviation Above Average'),
      T('std1Below', '1 Std Deviation Below Average'),
      T('std2Above', '2 Std Deviations Above Average'),
      T('std2Below', '2 Std Deviations Below Average'),
      T('std3Above', '3 Std Deviations Above Average'),
      T('std3Below', '3 Std Deviations Below Average'),
    ];
    return {
      description:
        types[Number(call(view, 'type') ?? 0)] ??
        T('aboveAverageRule', 'Above Average'),
      kind: 'average',
      style: styleRecord(),
    };
  }
  if (is('duplicateRule'))
    return {
      description: T('duplicateValuesRule', 'Duplicate Values'),
      kind: 'unique',
      style: styleRecord(),
    };
  if (is('uniqueRule'))
    return {
      description: T('uniqueValuesRule', 'Unique Values'),
      kind: 'unique',
      style: styleRecord(),
    };
  if (is('formulaRule')) {
    // The trial shows the formula with its leading '=' ("Formula: =A1>1"); cores may or may not keep it.
    const formula = String(call(view, 'value1') ?? call(view, 'formula') ?? '');
    return {
      description: T('formulaPrefix', 'Formula: {0}').replace(
        '{0}',
        formula.startsWith('=') || !formula ? formula : `=${formula}`,
      ),
      kind: 'formula',
      style: styleRecord(),
    };
  }
  if (is('dataBarRule'))
    return { description: T('dataBarType', 'Data Bar'), kind: 'dataBar' };
  if (is('twoColorScale') || is('threeColorScale'))
    return {
      description: T('colorScaleType', 'Color Scale'),
      kind: 'colorScale',
    };
  if (is('iconSetRule'))
    return { description: T('iconSetType', 'Icon Set'), kind: 'iconSet' };
  if (is('rowStateRule') || is('columnStateRule'))
    return {
      description: `${T('stateWord', 'State')} (${String(call(view, 'state') ?? '')})`,
      kind: 'state',
      style: styleRecord(),
    };
  return {
    description: T('ruleWord', 'Rule').concat(' ', String(type)),
    kind: 'rule',
  };
}
