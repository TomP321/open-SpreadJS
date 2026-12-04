import { type IScenario } from './scenarios.ts';
import type { ScenarioPanel } from './scenario-panel.ts';
import { type ScenarioPanelState } from './scenario-panel-state.ts';

export function scenarioPanelAddScenarioFromSelection(receiver: ScenarioPanel): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioPanelState;
    const sm = state.manager();
    if (!sm || !state.wb) return;
    const sheet = state.wb.getActiveSheet();
    const selection = sheet.getSelections()[0];
    if (!selection) return;
    const name = `Scenario ${sm.all().length + 1}`;
    const cells: { ref: string; value: unknown }[] = [];
    const label = (col: number): string => {
      let out = '';
      let n = col;
      do { out = String.fromCharCode(65 + (n % 26)) + out; n = Math.floor(n / 26) - 1; } while (n >= 0);
      return out;
    };
    for (let row = selection.row; row < selection.row + selection.rowCount; row++) {
      for (let col = selection.col; col < selection.col + selection.colCount; col++) {
        cells.push({ ref: `${label(col)}${row + 1}`, value: sheet.getValue(row, col) });
      }
    }
    sm.set({ name, overrides: [{ sheetName: sheet.name(), cells: cells as IScenario['overrides'][number]['cells'] }] });
    sm.setActiveScenario(name);
    state.refresh();
  }
