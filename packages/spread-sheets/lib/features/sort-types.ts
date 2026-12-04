export interface SortInfo {
  index: number;
  ascending: boolean;
}

export interface SortRangeOptions {
  byRows: boolean;
  sortInfo: (SortInfo & {
    compare?: (a: unknown, b: unknown) => number;
    compareFunction?: (a: unknown, b: unknown) => number;
    backColor?: string;
    fontColor?: string;
    order?: 'top' | 'bottom';
  })[];
}
