import type workbookDefaults from '../workbook-defaults.json';
import type worksheetDefaults from '../worksheet-defaults.json';

export interface SerializationOptions {
  ignoreStyle?: boolean;
  ignoreFormula?: boolean;
  [key: string]: unknown;
}

export type LiveWorkbookOptions = Omit<
  typeof workbookDefaults,
  | 'backgroundImage'
  | 'grayAreaBackColor'
  | 'showHorizontalScrollbar'
  | 'showVerticalScrollbar'
  | 'customList'
> & {
  backgroundImage: string | null;
  grayAreaBackColor: string | null;
  showHorizontalScrollbar: boolean | 'auto';
  showVerticalScrollbar: boolean | 'auto';
  customList: string[][];
  font?: string | null;
  [key: string]: unknown;
};

export type WorkbookOptions = Partial<LiveWorkbookOptions> & {
  sheetCount?: number;
};

export type WorksheetOptions = typeof worksheetDefaults & {
  sheetTabColor?: string;
  selectionBackColor?: string;
  selectionBorderColor?: string;
  [key: string]: unknown;
};
