import type { PivotTable, PivotSheet } from './pivot-table.ts';
// Internal view of the manager's state used only by the extracted construction operations.
export interface ManagerState {
  sheet: PivotSheet & object;
  tables: PivotTable[];
  findByName(name: string): PivotTable | undefined;
}
