import { type IScenario } from './scenarios.ts';
import type { ScenarioPanel } from './scenario-panel.ts';
import { type ScenarioPanelState } from './scenario-panel-state.ts';

export function scenarioPanelAddScenarioFromSelection(
  receiver: ScenarioPanel,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as ScenarioPanelState;
  const manager = state.manager();
  if (!manager || !state.wb) return;
  const sheet = state.wb.getActiveSheet();
  const selection = sheet.getSelections()[0];
  if (!selection) return;
  const name = `Scenario ${manager.all().length + 1}`;
  const cells: { ref: string; value: unknown }[] = [];
  const label = (col: number): string => {
    let columnName = '';
    let remaining = col;
    do {
      columnName = String.fromCharCode(65 + (remaining % 26)) + columnName;
      remaining = Math.floor(remaining / 26) - 1;
    } while (remaining >= 0);
    return columnName;
  };
  for (
    let row = selection.row;
    row < selection.row + selection.rowCount;
    row++
  ) {
    for (
      let col = selection.col;
      col < selection.col + selection.colCount;
      col++
    ) {
      cells.push({
        ref: `${label(col)}${row + 1}`,
        value: sheet.getValue(row, col),
      });
    }
  }
  // Selection values come from Worksheet.getValue (unknown); forward them raw into the public scenario shape.
  manager.set({
    name,
    overrides: [
      {
        sheetName: sheet.name(),
        cells: cells as IScenario['overrides'][number]['cells'],
      },
    ],
  });
  manager.setActiveScenario(name);
  state.refresh();
}
