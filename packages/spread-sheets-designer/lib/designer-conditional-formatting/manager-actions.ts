import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/base.ts';
import { conditionFormatsOf } from '../core-internals.ts';
import { refreshManager } from './manager-dialog.ts';
import { obj, call, numCall, cfRuleTypes } from './rule-access.ts';

/** TASK 68: the manager's ▲/▼ buttons reorder the rule through the public
 *  remove + add API (rule evaluation order is the collection order). */
export function moveConditionalRule(
  designer: Designer,
  index: number,
  delta: number,
): void {
  const sheet = activeSheet(designer);
  const formats = conditionFormatsOf(sheet);
  const rules = [...formats.getRules()];
  const target = index + delta;
  if (
    index < 0 ||
    index >= rules.length ||
    target < 0 ||
    target >= rules.length
  )
    return;
  const moved = rules[index]!;
  const reordered = [...rules];
  reordered.splice(index, 1);
  reordered.splice(target, 0, moved);
  for (const rule of rules) formats.removeRule(rule);
  for (const rule of reordered) formats.addRule(rule);
  refreshManager(designer, true);
}

/** Deletes the manager row `index` (the rules are re-read after every change). */
export function deleteConditionalRule(
  designer: Designer,
  index: number,
  reopen = true,
): void {
  const sheet = activeSheet(designer);
  const formats = conditionFormatsOf(sheet);
  const rule = formats.getRule(index);
  if (rule) formats.removeRule(rule);
  refreshManager(designer, reopen);
}

/** Toggles Stop If True of one rule. */
export function toggleConditionalRuleStop(
  designer: Designer,
  index: number,
  stop: boolean,
): void {
  const formats = conditionFormatsOf(activeSheet(designer));
  formats.getRule(index)?.stopIfTrue(stop);
  designer.invalidate();
  refreshManager(designer, true);
}

/** Duplicates the rule `index` onto the same ranges through the add* API. */
export function duplicateConditionalRule(
  designer: Designer,
  index: number,
): void {
  const sheet = activeSheet(designer);
  const formats = conditionFormatsOf(sheet);
  const rule = formats.getRule(index);
  if (!rule) return;
  const view = obj(rule);
  // The rule's dynamic ranges getter returns its existing range array.
  const ranges = (call(view, 'ranges') ?? []) as unknown[];
  const type = numCall(view, 'ruleType', -1);
  const ruleTypes = cfRuleTypes(designer);
  const style = call(view, 'style');
  const at = (name: string): boolean => Number(ruleTypes[name]) === type;
  switch (true) {
    case at('cellValueRule'):
      formats.addCellValueRule?.(
        numCall(view, 'operator', 6),
        call(view, 'value1'),
        call(view, 'value2'),
        style,
        ranges,
      );
      break;
    case at('formulaRule'):
      formats.addFormulaRule?.(
        String(call(view, 'formula') ?? 'TRUE'),
        style,
        ranges,
      );
      break;
    case at('duplicateRule'):
      formats.addDuplicateRule?.(style, ranges);
      break;
    case at('uniqueRule'):
      formats.addUniqueRule?.(style, ranges);
      break;
    case at('averageRule'):
      formats.addAverageRule?.(numCall(view, 'type', 0), style, ranges);
      break;
    case at('top10Rule'):
      formats.addTop10Rule?.(
        numCall(view, 'type', 0),
        Number(call(view, 'rank') ?? 10),
        style,
        ranges,
        !!call(view, 'isPercent'),
      );
      break;
    case at('dataBarRule'):
      formats.addDataBarRule?.(
        numCall(view, 'minType', 1),
        call(view, 'minValue'),
        numCall(view, 'maxType', 2),
        call(view, 'maxValue'),
        String(call(view, 'color') ?? '#638ec6'),
        ranges,
      );
      break;
    case at('iconSetRule'):
      formats.addIconSetRule?.(numCall(view, 'iconSetType', 0), ranges);
      break;
    default:
      formats.addFormulaRule?.('TRUE', style, ranges);
      break;
  }
  refreshManager(designer, true);
}
