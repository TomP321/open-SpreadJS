import type { Table } from './index.ts';

export type Row = Record<string, unknown>;
export type Column = {
  name?: string;
  value?: string;
  width?: number | string;
  [key: string]: unknown;
};
export type Options = {
  data?: unknown;
  remote?: {
    read: unknown;
    create?: unknown;
    update?: unknown;
    delete?: unknown;
    batch?: unknown;
  };
  batch?: boolean;
  autoSync?: boolean;
  schema?: {
    columns?: Record<string, Column>;
    dataPath?: string;
    hierarchy?: {
      type: 'Parent' | 'Level' | 'Custom' | 'ChildrenPath';
      column: string;
      outlineColumn?: string | { value: string; [key: string]: unknown };
      parse?: (options: { data: Row; index: number }) => unknown;
      unparse?: (options: {
        data: Row | undefined;
        index: number;
        parentData: Row | undefined;
      }) => unknown;
    };
  };
};
export type ViewOptions = {
  defaultColumnWidth?: number;
  [key: string]: unknown;
};
export type Relationship = {
  sourceTable: Table;
  sourceFieldName: string;
  sourceRelationshipName: string;
  targetTable: Table;
  targetFieldName: string;
  targetRelationshipName: string;
};
export type SheetFilter = {
  field: string;
  hierarchy?: boolean;
  matches: (value: unknown, path: unknown[], leafPaths: unknown[][]) => boolean;
};
