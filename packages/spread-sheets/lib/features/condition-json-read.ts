import { asRecord } from '../object-access.ts';
import { Condition } from './conditions.ts';
import { type JsonRecord, deserializeValue } from '../serialization.ts';
import { conditionState } from './condition-state.ts';
import { Range } from '../primitives.ts';

export function readConditionJSON(this: Condition, json: JsonRecord): void {
  const state = conditionState(this);
  if (json.compareType !== undefined) state.cmp = Number(json.compareType);
  if (json.item1) state.one = Condition.fromJSON(json.item1);
  if (json.item2) state.two = Condition.fromJSON(json.item2);
  if (json.expected !== undefined)
    state.args.expected = deserializeValue(json.expected);
  if (json.formula !== undefined) state.args.formula = json.formula;
  if (json.expectTypeId !== undefined)
    state.args.expectTypeId = Number(json.expectTypeId);
  if (json.customValueType !== undefined)
    state.args.customValueType = Number(json.customValueType);
  if (json.integerValue !== undefined)
    state.args.integerValue = !!json.integerValue;
  if (json.ignoreBlank !== undefined) state.ignoreBlank_ = !!json.ignoreBlank;
  const ranges: unknown[] = Array.isArray(json.ranges) ? json.ranges : [];
  for (const raw of ranges) {
    // Restore uses raw range records; validation would change malformed-input behavior.
    const range = asRecord(raw);
    state.ranges_.push(
      new Range(
        Number(range.row),
        Number(range.col),
        Number(range.rowCount),
        Number(range.colCount),
      ),
    );
  }
}
