import {
  type ScenarioOverrideValue,
  type RuntimeGroup,
  type RuntimeScenario,
} from './scenario-types.ts';
import { guid, scenarioRef } from './scenario-address.ts';
import { dataTableCells } from './scenario-table-json.ts';
import type { ScenarioManager } from './scenarios.ts';
import { type ScenarioManagerState } from './scenarios-state.ts';

export function scenarioManagerFromJSON(
  receiver: ScenarioManager,
  scenarios: unknown,
  additional: unknown,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
  state.runtime.clear();
  state.definitions.clear();
  state.applied = [];
  state.base.clear();
  state.active = null;
  state.workbook._scenariosCapturing = false;
  if (scenarios && typeof scenarios === 'object') {
    // Restore reads the original raw records; it must not sanitize legacy payloads.
    for (const [name, raw] of Object.entries(
      scenarios as Record<string, Record<string, unknown>>,
    )) {
      const scenario: RuntimeScenario = {
        name,
        userId: typeof raw.userId === 'string' ? raw.userId : guid(),
        overrides: new Map<string, RuntimeGroup>(),
      };
      // The raw overrides collection and its optional fields are part of persisted scenario data.
      for (const group of (raw.overrides as unknown[] | undefined) ?? []) {
        const entry = group as {
          sheetName?: string;
          comment?: string;
          hidden?: boolean;
          locked?: boolean;
          cells?: { ref: string; value: ScenarioOverrideValue }[];
        };
        if (!entry || typeof entry.sheetName !== 'string') continue;
        const cells = new Map<string, ScenarioOverrideValue>();
        for (const cell of entry.cells ?? [])
          if (cell && typeof cell.ref === 'string')
            cells.set(cell.ref, cell.value);
        for (const [ref, value] of dataTableCells(entry)) cells.set(ref, value);
        scenario.overrides.set(entry.sheetName, {
          sheetName: entry.sheetName,
          comment: entry.comment,
          hidden: entry.hidden,
          locked: entry.locked,
          cells,
        });
      }
      state.runtime.set(name, scenario);
      state.definitions.add(name);
    }
  }
  // Additional JSON retains the optional applied names and nested raw base values verbatim.
  const info = additional as {
    appliedScenarios?: Record<string, unknown>;
    baseValues?: Record<
      string,
      Record<string, Record<string, { value?: unknown }>>
    >;
    activeScenario?: string;
  } | null;
  if (info && typeof info === 'object') {
    if (info.appliedScenarios && typeof info.appliedScenarios === 'object')
      state.applied = Object.keys(info.appliedScenarios).filter((name) =>
        state.runtime.has(name),
      );
    if (info.baseValues && typeof info.baseValues === 'object') {
      for (const [sheetName, rows] of Object.entries(info.baseValues)) {
        const cells = state.ensureBase(sheetName);
        for (const [rowKey, columns] of Object.entries(rows ?? {}))
          for (const [colKey, entry] of Object.entries(columns ?? {}))
            cells.set(scenarioRef(Number(rowKey), Number(colKey)), entry.value);
      }
    }
    if (
      typeof info.activeScenario === 'string' &&
      state.runtime.has(info.activeScenario)
    ) {
      state.active = info.activeScenario;
      state.workbook._scenariosCapturing = true;
    }
  }
}
