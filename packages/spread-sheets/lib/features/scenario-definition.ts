import { type ScenarioOverrideValue, type IScenarioOverrides, type IScenario, type RuntimeGroup, type RuntimeScenario } from './scenario-types.ts';
import { guid } from './scenario-address.ts';
import { dataTableCells } from './scenario-table-json.ts';
import type { ScenarioManager } from './scenarios.ts';
import { type ScenarioManagerState } from './scenarios-state.ts';

export function scenarioManagerSet(receiver: ScenarioManager, scenario: IScenario): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
    const name = String((scenario as IScenario | null)?.name ?? '');
    const live = state.runtime.get(name);
    if (live) {
      const groups = new Map<string, RuntimeGroup>();
      for (const group of (scenario.overrides ?? []) as IScenarioOverrides[]) {
        if (!group || typeof group.sheetName !== 'string') continue;
        const entry = groups.get(group.sheetName) ?? { sheetName: group.sheetName, cells: new Map<string, ScenarioOverrideValue>() };
        entry.comment = group.comment;
        entry.hidden = group.hidden;
        entry.locked = group.locked;
        for (const cell of group.cells ?? []) {
          if (!cell || typeof cell.ref !== 'string') continue;
          entry.cells.set(String(cell.ref), cell.value);
        }
        for (const [ref, value] of dataTableCells(group)) entry.cells.set(ref, value);
        groups.set(group.sheetName, entry);
      }
      live.overrides = groups;
      return;
    }
    if (name) state.definitions.add(name);
  }

export function scenarioManagerRemove(receiver: ScenarioManager, name?: string): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
    const names = name === undefined ? [...[...state.runtime.keys(), ...state.definitions]] : [name];
    for (const scenarioName of names) {
      state.runtime.delete(scenarioName);
      state.definitions.delete(scenarioName);
      if (state.active === scenarioName) {
        state.active = null;
        state.workbook._scenariosCapturing = false;
      }
      state.applied = state.applied.filter((appliedName) => appliedName !== scenarioName);
    }
  }

export function scenarioManagerSetActiveScenario(receiver: ScenarioManager, name: string | null): boolean {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
    if (name === null || name === undefined) {
      state.active = null;
      state.workbook._scenariosCapturing = false;
      return true;
    }
    if (state.active !== null) return false; // only one active scenario at a time
    if (!state.runtime.has(name) && !state.definitions.has(name)) return false;
    const scenario = state.materialize(name);
    state.active = name;
    state.workbook._scenariosCapturing = true;
    if (!state.applied.includes(scenario.name)) state.applied.push(scenario.name);
    return true;
  }

export function scenarioManagerMaterialize(receiver: ScenarioManager, name: string): RuntimeScenario {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
    let scenario = state.runtime.get(name);
    if (!scenario) {
      scenario = { name, userId: guid(), overrides: new Map<string, RuntimeGroup>() };
      state.runtime.set(name, scenario);
    }
    return scenario;
  }
