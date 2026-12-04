import type { Table } from '../tables.ts';
import type { TableSlicerData } from './table-data.ts';

export type TableDataState = Omit<TableSlicerData, never> & { tableRef: Table };
