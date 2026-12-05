import type { View } from './view.ts';
import type { Table } from './table.ts';
import type { Row, Column, ViewOptions, SheetFilter } from './types.ts';
import type { GroupDescription } from './group.ts';
import type { Filter } from './filter.ts';
import type { AstNode } from '../calc/parser.ts';

export interface ViewState extends Pick<View, keyof View> {
  table: Table | undefined;
  options: ViewOptions | undefined;
  columnInfos: Column[];
  explicitColumns: (string | Column)[] | undefined;
  defaultColumns: boolean;
  sorts:
    | {
        field: string;
        ascending?: boolean;
        compare?: (a: unknown, b: unknown, ascending: boolean) => number;
      }[]
    | undefined;
  filters: Filter[];
  groups: GroupDescription[];
  pinnedRows: Set<Row>;
  sheetFilters: SheetFilter[];
  hierarchyFilterRows: Set<Row>;
  filteredHierarchyInsertions: Set<Row>;
  listeners: Set<() => void>;
  cachedRows?: Row[];
  cachedRevision: number;
  summaryValues: WeakMap<Row, Record<string, unknown>>;
  summaryFormulas: Map<string, AstNode>;
  hierarchyParents(rows: Row[]): Map<Row, Row>;
  orderedRows(): Row[];
  insertCustomHierarchyItem(operation: string, index: number, item?: Row): void;
  editCustomHierarchy(
    operation: string,
    index: number,
    item?: Row,
    withChildren?: boolean,
  ): void;
}

export function viewState(view: View): ViewState {
  // Helpers operate on the same instance; this assertion exposes private state
  // only to the internal modules without adding any members to View.
  return view as unknown as ViewState;
}
