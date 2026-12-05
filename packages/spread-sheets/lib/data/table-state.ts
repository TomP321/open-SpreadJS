import type { Table } from './table.ts';
import type { Row } from './types.ts';
import type { AstNode } from '../calc/parser.ts';

export interface TableState extends Pick<Table, keyof Table> {
  rows: Row[] | undefined;
  sourceRows: Row[] | undefined;
  sourceItems: Map<Row, Row>;
  childParents: Map<Row, Row>;
  remoteSnapshot: { row: Row; values: Row; source?: Row; sourceValues?: Row }[];
  formulas: Map<string, AstNode>;
  changes: Map<
    Row,
    { type: 'insert' | 'update' | 'delete'; oldDataItem?: Row; index?: number }
  >;
  sourceIndexes: Map<Row, number>;
  nextSourceIndex: number;
  writeSource(row: Row, values: Row): void;
}

export function tableState(table: Table): TableState {
  // Helpers retain the original receiver and live private fields; private members
  // are not structurally accessible in TypeScript.
  return table as unknown as TableState;
}
