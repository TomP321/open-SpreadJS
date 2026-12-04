import { type IScenario, type RuntimeScenario } from './scenario-types.ts';
import { dataTableJSON, baseValuesJSON } from './scenario-table-json.ts';
import type { ScenarioManager } from './scenarios.ts';
import { type ScenarioManagerState } from './scenarios-state.ts';

export function scenarioManagerScenariosJSON(receiver: ScenarioManager): Record<string, unknown> | undefined {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
    if (!state.runtime.size) return undefined;
    const result: Record<string, unknown> = {};
    for (const scenario of state.runtime.values()) {
      result[scenario.name] = {
        name: scenario.name,
        userId: scenario.userId,
        overrides: [...scenario.overrides.values()].map((group) => ({
          sheetName: group.sheetName,
          ...(group.comment === undefined ? {} : { comment: group.comment }),
          ...(group.hidden === undefined ? {} : { hidden: group.hidden }),
          ...(group.locked === undefined ? {} : { locked: group.locked }),
          dataTable: dataTableJSON(group),
        })),
      };
    }
    return result;
  }

export function scenarioManagerAdditionalJSON(receiver: ScenarioManager): Record<string, unknown> {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
    const active = state.active;
    return {
      appliedScenarios: Object.fromEntries(state.applied.map((name) => [name, true])),
      baseValues: Object.fromEntries([...state.base].map(([sheetName, cells]) => [sheetName, baseValuesJSON(cells)])),
      ...(active === null ? {} : { activeScenario: active }),
    };
  }

export function scenarioManagerPublicScenario(scenario: RuntimeScenario): IScenario {
    return {
      name: scenario.name,
      userId: scenario.userId,
      overrides: [...scenario.overrides.values()].map((group) => ({
        sheetName: group.sheetName,
        ...(group.comment === undefined ? {} : { comment: group.comment }),
        ...(group.hidden === undefined ? {} : { hidden: group.hidden }),
        ...(group.locked === undefined ? {} : { locked: group.locked }),
        cells: [...group.cells.entries()].map(([ref, value]) => ({ ref, value })),
      })),
    };
  }
