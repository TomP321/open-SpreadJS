import { GC } from '../generated/enums.ts';
import { instanceProperties } from '../not-implemented.ts';

const { SheetArea } = GC.Spread.Sheets;
const { SearchFoundFlags, SearchFlags, SearchOrder } = GC.Spread.Sheets.Search;

/**
 * Configures a first-match cell search on a worksheet or workbook. Create an instance
 * rather than a plain object so the fields required by the scanner are initialized.
 * @example
 * const condition = new GC.Spread.Sheets.Search.SearchCondition();
 * condition.searchString = 'Total';
 * const result = sheet.search(condition);
 */
export class SearchCondition {
  /** First zero-based sheet index for workbook searches; -1 starts at the first sheet. */
  startSheetIndex = -1;
  /** Last sheet index, inclusive; -1 uses the last sheet. An out-of-bounds window matches nothing. */
  endSheetIndex = -1;
  /** Empty or null strings match nothing. */
  searchString: string | null = null;
  /** Combine SearchFlags with bitwise OR to configure text matching. */
  searchFlags: number = SearchFlags.none;
  searchOrder: number = SearchOrder.zOrder;
  /** Combine SearchFoundFlags to search more than one content type per cell. */
  searchTarget: number = SearchFoundFlags.cellText;
  sheetArea: number = SheetArea.viewport;
  /** Inclusive zero-based starting row; -1 begins at row zero. */
  rowStart = -1;
  /** Inclusive starting column on the starting row; later rows scan all columns. */
  columnStart = -1;
  /** @remarks Not implemented as an upper scan bound. */
  rowEnd = -1;
  /** @remarks Not implemented as an upper scan bound. */
  columnEnd = -1;
  /** Required numeric field; the scan uses rowStart instead and does not update this field. */
  findBeginRow = -1;
  /** Required numeric field; the scan uses columnStart instead and does not update this field. */
  findBeginColumn = -1;
}

/**
 * Describes the first matching cell, or a miss (indices -1, no matching flags and
 * null text). One cell can match multiple content targets.
 */
export class SearchResult {
  /** Zero-based column of the match; -1 when absent. */
  foundColumnIndex = -1;
  /** Zero-based row of the match; -1 when absent. */
  foundRowIndex = -1;
  /** Bitwise union of the requested content types that matched the cell. */
  searchFoundFlag: number = SearchFoundFlags.none;
  /** Zero-based sheet index for a workbook match; always -1 for a worksheet search. */
  foundSheetIndex = -1;
  /** Full matching content of the highest matching target bit, not just the query substring. */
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
