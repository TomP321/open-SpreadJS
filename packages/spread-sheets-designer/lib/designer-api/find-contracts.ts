/** Payload of the Find/Replace dialog: the search criteria the ribbon dialog collects. */
/** Search options of the Find/Replace dialog (type alias so the dialog's `DialogData` record can be viewed through it with a plain assertion). */
export type FindSearchOptions = {
  searchText?: string;
  replaceText?: string;
  within?: string;
  searchOrder?: string;
  lookIn?: string;
  matchCase?: boolean;
  matchExactly?: boolean;
  useWildcards?: boolean;
  ignoreHidden?: boolean;
  results?: FindSearchResult[];
  resultsLabel?: string;
};

/** One Find All result row. */
export interface FindSearchResult {
  book: string;
  sheet: string;
  cell: string;
  value: string;
  row: number;
  col: number;
  sheetIndex: number;
}

/** Surface of the FindReplaceController the Find/Replace dialog template drives (declared structurally to keep designer-api.ts independent of find.ts). */
export interface DesignerFindController {
  open(mode: 'find' | 'replace'): void;
  findNext(data: FindSearchOptions): boolean;
  findAll(data: FindSearchOptions): FindSearchResult[];
  replaceNext(data: FindSearchOptions): boolean;
  replaceAll(data: FindSearchOptions): number;
}
