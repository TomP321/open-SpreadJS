import { Range } from '../primitives.ts';
import type { DataRange } from './data-range.ts';

export interface IDataProvider {
  host?: DataRange;
  getValue?: (row: number, col: number) => unknown;
  setValue?: (
    row: number,
    col: number,
    value: unknown,
    changes: unknown[],
  ) => boolean;
  getStyle?: (row: number, col: number) => unknown;
  getSpans?: (
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
  ) => Range[];
  onRowChange?: (
    row: number,
    rowCount: number,
    changeType: 'add' | 'delete',
    changes: unknown[],
  ) => void;
  onColumnChange?: (
    col: number,
    colCount: number,
    changeType: 'add' | 'delete',
    changes: unknown[],
  ) => void;
  onCopy?: (
    name: string,
  ) => { name: string; dataProvider: IDataProvider } | boolean;
  onClear?: (
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    changes: unknown[],
  ) => boolean;
  onDestroy?: () => void;
  undo?: (change: unknown) => void;
  // The trial accepts provider JSON without `typeName` (probe
  // f40dr3-manager-json: our `{ kind: 'probe' }` round-tripped verbatim), so
  // the member is optional in our declaration.
  toJSON?: () => { typeName?: string; [prop: string]: unknown };
  fromJSON?: (options: { typeName: string; [prop: string]: unknown }) => void;
  [prop: string]: unknown;
}

export interface IDataRangeOptions {
  sticky: {
    top: number;
  };
}

export interface DataRangeRecord {
  name: string;
  range: { row: number; col: number; rowCount: number; colCount: number };
  dataProvider?: unknown;
  options: IDataRangeOptions;
}
