export type SortInfo = {
  field: string;
  ascending?: boolean;
  compare?: string | ((a: unknown, b: unknown, ascending: boolean) => number);
};
export type RowAction = {
  [key: string]: unknown;
  name?: string;
  icons?: (string | number)[];
  iconSelector?: (
    item: unknown,
    index: number,
    context: unknown,
  ) => number | boolean;
  iconSize?: number | { width?: number; height?: number };
  command?: string;
  tooltip?: string;
};
export type FilterInfo = {
  field: string;
  values?: { value: unknown; type?: string }[];
  condition?: unknown;
  paths?: { path: unknown[]; type?: string }[];
};
