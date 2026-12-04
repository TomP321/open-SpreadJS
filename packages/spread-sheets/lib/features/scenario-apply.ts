import { parseScenarioRef } from './scenario-address.ts';
import type { ScenarioManager } from './scenarios.ts';
import { type ScenarioManagerState } from './scenarios-state.ts';

export function scenarioManagerApply(receiver: ScenarioManager, name: string): boolean {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
    const scenario = state.runtime.get(name);
    if (!scenario) return false;
    for (const group of scenario.overrides.values()) {
      const sheet = state.workbook.getSheetFromName(group.sheetName);
      if (!sheet) continue;
      for (const [ref, value] of group.cells) {
        const cell = parseScenarioRef(ref);
        if (!cell) continue;
        const baseSheet = state.ensureBase(group.sheetName);
        if (!baseSheet.has(ref)) baseSheet.set(ref, sheet.getValue(cell.row, cell.col));
        state.muted = true;
        try {
          sheet.setValue(cell.row, cell.col, value === undefined ? null : value);
        } finally {
          state.muted = false;
        }
      }
    }
    if (!state.applied.includes(name)) state.applied.push(name);
    return true;
  }

export function scenarioManagerRestore(receiver: ScenarioManager, name?: string): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioManagerState;
    const names = name === undefined ? [...state.applied] : [name];
    for (const scenarioName of names) {
      const scenario = state.runtime.get(scenarioName);
      if (!scenario) continue;
      for (const group of scenario.overrides.values()) {
        const baseSheet = state.base.get(group.sheetName);
        if (!baseSheet) continue;
        const sheet = state.workbook.getSheetFromName(group.sheetName);
        if (!sheet) continue;
        for (const ref of group.cells.keys()) {
          if (!baseSheet.has(ref)) continue;
          const cell = parseScenarioRef(ref);
          if (!cell) continue;
          state.muted = true;
          try {
            sheet.setValue(cell.row, cell.col, baseSheet.get(ref) ?? null);
          } finally {
            state.muted = false;
          }
          baseSheet.delete(ref);
        }
      }
      state.applied = state.applied.filter((appliedName) => appliedName !== scenarioName);
    }
  }
