import type { Condition } from './conditions.ts';
import { type JsonRecord, serializeValue } from '../serialization.ts';
import { conditionState } from './condition-state.ts';

export function conditionToJSON(this: Condition): JsonRecord {
  const state = conditionState(this);
  const json: JsonRecord = { conType: state.conType };
  if (state.cmp !== undefined) json.compareType = state.cmp;
  // TASK 146 battery (validation/dataValidation, official probe): the trial keeps `ignoreBlank` on the
  // outer condition only — the `item1`/`item2` halves of a composite never carry it.
  if (state.one) { json.item1 = state.one.toJSON(); delete (json.item1 as JsonRecord).ignoreBlank; }
  if (state.two) { json.item2 = state.two.toJSON(); delete (json.item2 as JsonRecord).ignoreBlank; }
  const relation = !!(state.one || state.two);
  // TASK 134 (battery 5 `dvFormula.json`, probe `num`): the trial writes `ignoreBlank` right
  // after the compare/item keys and before `expected`/`formula`; only relation conditions carry
  // it last, after both items.
  if (!relation && state.args.ignoreBlank !== undefined) json.ignoreBlank = state.args.ignoreBlank;
  for (const key of ['expected', 'formula', 'expectTypeId', 'customValueType', 'integerValue', 'type', 'isPercent'])
    if (state.args[key] !== undefined && !(key === 'integerValue' && !state.args[key])) json[key] = serializeValue(state.args[key]);
  if (state.treatNullAsZero_) json.treatNullValueAsZero = true;
  if (relation && state.args.ignoreBlank !== undefined) json.ignoreBlank = state.args.ignoreBlank;
  if (state.args.ignoreCase !== undefined) json.ignoreCase = state.args.ignoreCase;
  if (state.args.useWildCards !== undefined) json.useWildCards = state.args.useWildCards;
  if (state.ranges_.length)
    json.ranges = state.ranges_.map((range) => ({
      row: range.row,
      col: range.col,
      rowCount: range.rowCount,
      colCount: range.colCount,
    }));
  return json;
}
