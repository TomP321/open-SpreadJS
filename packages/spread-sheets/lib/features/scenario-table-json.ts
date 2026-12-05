import {
  type ScenarioOverrideValue,
  type RuntimeGroup,
} from './scenario-types.ts';
import { scenarioRef, parseScenarioRef } from './scenario-address.ts';

export function dataTableJSON(
  group: RuntimeGroup,
): Record<string, Record<string, { value: unknown }>> {
  const rows: Record<string, Record<string, { value: unknown }>> = {};
  for (const [ref, value] of group.cells) {
    const cell = parseScenarioRef(ref);
    if (!cell) continue;
    const row = (rows[String(cell.row)] ??= {});
    row[String(cell.col)] = { value };
  }
  return rows;
}

export function dataTableCells(
  group: unknown,
): Map<string, ScenarioOverrideValue> {
  const cells = new Map<string, ScenarioOverrideValue>();
  // Serialized scenario data carries raw override values; preserve the existing optional reads.
  const table = (
    group as {
      dataTable?: Record<
        string,
        Record<string, { value?: ScenarioOverrideValue }>
      >;
    }
  ).dataTable;
  if (!table || typeof table !== 'object') return cells;
  for (const [rowKey, columns] of Object.entries(table))
    for (const [colKey, entry] of Object.entries(columns ?? {}))
      cells.set(scenarioRef(Number(rowKey), Number(colKey)), entry?.value);
  return cells;
}

export function baseValuesJSON(
  cells: Map<string, unknown>,
): Record<string, Record<string, { value: unknown }>> {
  const rows: Record<string, Record<string, { value: unknown }>> = {};
  for (const [ref, value] of cells) {
    const cell = parseScenarioRef(ref);
    if (!cell) continue;
    const row = (rows[String(cell.row)] ??= {});
    row[String(cell.col)] = { value };
  }
  return rows;
}
