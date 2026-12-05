import type { PivotTable } from './pivot-table.ts';
import type { PivotTableFields } from './pivot-table-private-fields.ts';
import type { PivotTablePrivateMethods } from './pivot-table-private-methods.ts';
/** The implementation sees private state without changing the public class contract. */
export type PivotTableState = Omit<PivotTable, never> &
  PivotTableFields &
  PivotTablePrivateMethods;
