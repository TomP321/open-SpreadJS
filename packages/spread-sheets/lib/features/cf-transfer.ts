import type { ConditionalFormats } from './conditional-formatting.ts';
import { Range } from '../primitives.ts';
import { conditionalFormatsState } from './cf-collection-state.ts';
import type { ConditionRuleBase } from './cf-base.ts';
import { subtractRange } from '../sheet-common.ts';
import { ruleFromJSON } from './cf-rule-json.ts';

export function transferRules(
  this: ConditionalFormats,
  from: Range,
  deltaR: number,
  deltaC: number,
  move: boolean,
  into?: ConditionalFormats,
): void {
  const state = conditionalFormatsState(this);
  const host = into ?? this;
  const hits: { rule: ConditionRuleBase; portions: Range[] }[] = [];
  for (const rule of state.rules) {
    const portions: Range[] = [];
    for (const range of rule.ranges()) {
      const r1 = Math.max(range.row, from.row),
        c1 = Math.max(range.col, from.col);
      const r2 = Math.min(range.row + range.rowCount, from.row + from.rowCount),
        c2 = Math.min(range.col + range.colCount, from.col + from.colCount);
      if (r1 >= r2 || c1 >= c2) continue;
      const portion = new Range(r1, c1, r2 - r1, c2 - c1);
      const shifted = new Range(
        portion.row + deltaR,
        portion.col + deltaC,
        portion.rowCount,
        portion.colCount,
      );
      if (
        !move &&
        host === this &&
        rule
          .ranges()
          .some((existing) =>
            existing.contains(
              shifted.row,
              shifted.col,
              shifted.rowCount,
              shifted.colCount,
            ),
          )
      )
        continue;
      portions.push(portion);
    }
    if (portions.length) hits.push({ rule, portions });
  }
  if (!hits.length) return;
  if (move)
    for (const { rule, portions } of hits) {
      let rest = rule.ranges();
      for (const portion of portions)
        rest = rest.flatMap((range) => subtractRange(range, portion));
      if (rest.length) rule.ranges(rest);
      else {
        const index = state.rules.indexOf(rule);
        if (index >= 0) state.rules.splice(index, 1);
      }
    }
  for (const { rule, portions } of hits) {
    const record = rule.toJSON();
    record.ranges = portions.map((portion) => ({
      row: portion.row + deltaR,
      col: portion.col + deltaC,
      rowCount: portion.rowCount,
      colCount: portion.colCount,
    }));
    delete record.priority;
    const clone = ruleFromJSON(record);
    if (clone) host.addRule(clone);
  }
  conditionalFormatsState(host)._epochBump();
  conditionalFormatsState(host).sheet.invalidateLayout?.();
  if (host !== this) {
    state._epochBump();
    state.sheet.invalidateLayout?.();
  }
}
