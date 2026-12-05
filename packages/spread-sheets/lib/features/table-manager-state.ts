import type { Worksheet } from '../worksheet.ts';
import type { TableManager } from './table-manager.ts';

export type TableManagerState = Omit<TableManager, never> & {
  sheet: Worksheet;
};

export function tableManagerState(manager: TableManager): TableManagerState {
  // Internal view of the same receiver, so callbacks still observe the current sheet reference.
  return manager as unknown as TableManagerState;
}
