import { GC } from '../generated/enums.ts';
import { instanceProperties } from '../not-implemented.ts';

const { SheetArea } = GC.Spread.Sheets;
const { SearchFoundFlags, SearchFlags, SearchOrder } = GC.Spread.Sheets.Search;

/**
 * The query record, in the trial's own field order and with the values a freshly
 * constructed condition carries there.
 */
export class SearchCondition {
  startSheetIndex = -1;
  endSheetIndex = -1;
  searchString: string | null = null;
  searchFlags: number = SearchFlags.none;
  searchOrder: number = SearchOrder.zOrder;
  searchTarget: number = SearchFoundFlags.cellText;
  sheetArea: number = SheetArea.viewport;
  rowStart = -1;
  columnStart = -1;
  rowEnd = -1;
  columnEnd = -1;
  /** Position the scan begins at; the trial leaves it alone after a search. */
  findBeginRow = -1;
  findBeginColumn = -1;
}

/** The answer record, in the trial's field order. */
export class SearchResult {
  foundColumnIndex = -1;
  foundRowIndex = -1;
  searchFoundFlag: number = SearchFoundFlags.none;
  foundSheetIndex = -1;
  foundString: unknown = null;
}

// `SearchCondition` and `SearchResult` are data records: the trial stores the
// fields on every instance (probe t105 `searchCondition`), the constructors
// above shadow these lazy prototype accessors with the real defaults.
instanceProperties(
  SearchCondition,
  'columnEnd', 'columnStart', 'endSheetIndex', 'rowEnd', 'rowStart', 'searchFlags', 'searchOrder', 'searchString',
  'searchTarget', 'sheetArea', 'startSheetIndex',
);
instanceProperties(SearchResult, 'foundColumnIndex', 'foundRowIndex', 'foundSheetIndex', 'foundString', 'searchFoundFlag');
