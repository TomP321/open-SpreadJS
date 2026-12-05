import type { PivotBoundSlicer } from './pivot-bound-slicer.ts';
import type { JsonRecord } from '../../serialization.ts';
import type { PivotConnectionState } from './pivot-connection-state.ts';

export function pivotConnectionToJson(
  receiver: PivotBoundSlicer,
  json: JsonRecord,
): JsonRecord {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotConnectionState;
  json.pivotTableName = state.names()[0];
  json.pivotTableNames = [...state.names()];
  json.slicerCacheName = state.nameInFormula();
  json.nameInFormula = state.nameInFormula();
  json.columnName = state.fieldName();
  return json;
}

export function pivotConnectionFromJson(
  receiver: PivotBoundSlicer,
  json: JsonRecord,
): void {
  const names = (
    Array.isArray(json.pivotTableNames)
      ? json.pivotTableNames
      : [json.pivotTableName]
  )
    .map(String)
    .filter((name) => name && name !== 'undefined');
  receiver.customProps.pivotTables = names;
  if (typeof json.columnName === 'string' && json.columnName)
    receiver.columnNameValue = json.columnName;
}
