import type { DesignerApi as Designer } from '../designer-api.ts';
import { conditionFormatsOf } from '../core-internals.ts';
import { activeSheet } from '../commands/base.ts';
import { obj, cfRuleTypes, numCall, call } from './rule-access.ts';
import { showNewFormattingRule } from './rule-dialog.ts';

/* ------------------------------------------------------------- rule editing --- */

/** Edit Rule...: loads the manager row into the rule dialog. */
export function editConditionalRule(designer: Designer, index: number): void {
  const formats = conditionFormatsOf(activeSheet(designer));
  const rule = formats.getRule(index);
  if (!rule) return;
  const view = obj(rule);
  const ruleTypes = cfRuleTypes(designer);
  const type = numCall(view, 'ruleType', -1);
  const is = (name: string): boolean => type === Number(ruleTypes[name]);
  const style = call(view, 'style');
  const data: Record<string, unknown> = {
    style: style && typeof style === 'object' ? { ...style } : undefined,
  };
  switch (true) {
    case is('cellValueRule'):
      Object.assign(data, {
        type: 1,
        operator: numCall(view, 'operator', 6),
        value1: call(view, 'value1'),
        value2: call(view, 'value2'),
      });
      break;
    case is('formulaRule'):
      Object.assign(data, {
        type: 5,
        formula: String(call(view, 'formula') ?? ''),
      });
      break;
    case is('duplicateRule') || is('uniqueRule'):
      Object.assign(data, {
        type: 4,
        uniqueOrDuplicate: is('uniqueRule') ? 'unique' : 'duplicate',
      });
      break;
    case is('averageRule'):
      Object.assign(data, {
        type: 3,
        average: numCall(view, 'type', 0) === 1 ? 'below' : 'above',
      });
      break;
    case is('top10Rule'):
      Object.assign(data, {
        type: 2,
        isTop: numCall(view, 'type', 0) === 0,
        rank: call(view, 'rank'),
        isPercent: !!call(view, 'isPercent'),
      });
      break;
    case is('dataBarRule'):
      Object.assign(data, {
        type: 0,
        valueFormat: 'Data Bar',
        barColor: String(call(view, 'color') ?? '#638ec6'),
      });
      break;
    case is('iconSetRule'):
      Object.assign(data, {
        type: 0,
        valueFormat: 'Icon Sets',
        iconSetType: numCall(view, 'iconSetType', 0),
      });
      break;
    case is('colorScaleRule'): {
      // The rule exposes its scale points through a dynamic getter.
      const scales = (call(view, 'colorScaleTypes') ??
        call(view, 'scales') ??
        []) as unknown[];
      Object.assign(data, {
        type: 0,
        valueFormat: scales.length >= 3 ? '3-Color Scale' : '2-Color Scale',
      });
      break;
    }
    default:
      Object.assign(data, { type: 0, valueFormat: 'Style' });
      break;
  }
  showNewFormattingRule(designer, undefined, {
    data,
    editing: index,
    returnToManager: true,
  });
}

/** The manager's rule-dialog opener with the default preset. */
export function newConditionalRule(designer: Designer): void {
  showNewFormattingRule(designer, 'style', { returnToManager: true });
}
