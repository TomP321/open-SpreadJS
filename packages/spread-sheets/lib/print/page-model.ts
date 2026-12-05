export interface AxisPageModel {
  headerSize: number;
  contentSize: number;
  contentOffset: number;
  itemStart: number;
  itemEnd: number;
  repeatItemStart: number;
  repeatItemEnd: number;
}

export interface PageModel {
  sheetIndex: number;
  pageNumber: number;
  rowPageIndex: number;
  columnPageIndex: number;
  pageNumberInSheet: number;
  rowPageIndexInSheet: number;
  columnPageIndexInSheet: number;
  rowPage: AxisPageModel;
  columnPage: AxisPageModel;
  paperSize: { width: number; height: number };
  pageImageableArea: { x: number; y: number; width: number; height: number };
  workbookName: string;
  worksheetName: string;
  scale: number;
}

/**
 * Snapshot of page geometry returned by the runtime pagination helpers.
 * Dimensions and offsets are CSS pixels, not PaperSize's hundredths of an inch.
 */
export class SheetPageInfo {
  constructor(private _page: PageModel) {}
  /** Size of the page content including the allocated row/column header bands. */
  getPageSize(): { width: number; height: number } {
    const { rowPage, columnPage } = this._page;
    return {
      width: columnPage.contentSize + columnPage.headerSize,
      height: rowPage.contentSize + rowPage.headerSize,
    };
  }
  sheetIndex(): number { return this._page.sheetIndex; }
  /** Displayed page number, including the configured firstPageNumber. */
  pageNumber(): number { return this._page.pageNumber; }
  columnPageIndex(): number { return this._page.columnPageIndex; }
  rowPageIndex(): number { return this._page.rowPageIndex; }
  /** One-based page position within the sheet, independent of firstPageNumber. */
  pageNumberInSheet(): number { return this._page.pageNumberInSheet; }
  columnPageIndexInSheet(): number { return this._page.columnPageIndexInSheet; }
  rowPageIndexInSheet(): number { return this._page.rowPageIndexInSheet; }
  /** Detached description of the column band with zero-based inclusive item bounds. */
  columnPage(): AxisPageModel { return { ...this._page.columnPage }; }
  /** Detached description of the row band with zero-based inclusive item bounds. */
  rowPage(): AxisPageModel { return { ...this._page.rowPage }; }
  paperSize(): { width: number; height: number } { return { ...this._page.paperSize }; }
  pageImageableArea(): { x: number; y: number; width: number; height: number } { return { ...this._page.pageImageableArea }; }
  workbookName(): string { return this._page.workbookName; }
  worksheetName(): string { return this._page.worksheetName; }
  /** @internal */
  _model(): PageModel { return this._page; }
}
