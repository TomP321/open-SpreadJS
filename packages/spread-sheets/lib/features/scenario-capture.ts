import { type Worksheet } from '../worksheet.ts';
import {
  type ScenarioOverrideValue,
  type IScenarioOverrides,
} from './scenario-types.ts';
import { scenarioRef } from './scenario-address.ts';
import type { ScenarioManager } from './scenarios.ts';
import { type ScenarioManagerState } from './scenarios-state.ts';

export function scenarioManagerGetBaseValues(
  receiver: ScenarioManager,
): IScenarioOverrides[] {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
  const result: IScenarioOverrides[] = [];
  for (const [sheetName, cells] of state.base) {
    if (!cells.size) continue;
    result.push({
      sheetName,
      // Preserve the raw base values when projecting into the public ScenarioOverrideValue union.
      cells: [...cells.entries()].map(([ref, value]) => ({
        ref,
        value: value as ScenarioOverrideValue,
      })),
    });
  }
  return result;
}

export function scenarioManagerCaptureStart(
  receiver: ScenarioManager,
  sheet: Worksheet,
  row: number,
  col: number,
): boolean {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
  if (!state.active || state.muted) return false;
  const scenario = state.runtime.get(state.active);
  if (!scenario) return false;
  const ref = scenarioRef(row, col);
  const baseSheet = state.ensureBase(sheet.name());
  if (!baseSheet.has(ref)) baseSheet.set(ref, sheet.getValue(row, col));
  return true;
}

export function scenarioManagerCaptureEnd(
  receiver: ScenarioManager,
  sheet: Worksheet,
  row: number,
  col: number,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
  if (!state.active || state.muted) return;
  const scenario = state.runtime.get(state.active);
  if (!scenario) return;
  const ref = scenarioRef(row, col);
  let group = scenario.overrides.get(sheet.name());
  if (!group) {
    group = {
      sheetName: sheet.name(),
      cells: new Map<string, ScenarioOverrideValue>(),
    };
    scenario.overrides.set(sheet.name(), group);
  }
  // Worksheet.getValue is unknown; capture the original value without narrowing or coercion.
  group.cells.set(ref, sheet.getValue(row, col) as ScenarioOverrideValue);
}

export function scenarioManagerEnsureBase(
  receiver: ScenarioManager,
  sheetName: string,
): Map<string, unknown> {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
  let cells = state.base.get(sheetName);
  if (!cells) {
    cells = new Map<string, unknown>();
    state.base.set(sheetName, cells);
  }
  return cells;
}
