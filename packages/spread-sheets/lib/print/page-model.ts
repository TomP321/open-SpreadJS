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

/** One page of one sheet; shape follows the trial's `getPage()` result. */
export class SheetPageInfo {
  constructor(private _page: PageModel) {}
  getPageSize(): { width: number; height: number } {
    const { rowPage, columnPage } = this._page;
    return {
      width: columnPage.contentSize + columnPage.headerSize,
      height: rowPage.contentSize + rowPage.headerSize,
    };
  }
  sheetIndex(): number { return this._page.sheetIndex; }
  pageNumber(): number { return this._page.pageNumber; }
  columnPageIndex(): number { return this._page.columnPageIndex; }
  rowPageIndex(): number { return this._page.rowPageIndex; }
  pageNumberInSheet(): number { return this._page.pageNumberInSheet; }
  columnPageIndexInSheet(): number { return this._page.columnPageIndexInSheet; }
  rowPageIndexInSheet(): number { return this._page.rowPageIndexInSheet; }
  columnPage(): AxisPageModel { return { ...this._page.columnPage }; }
  rowPage(): AxisPageModel { return { ...this._page.rowPage }; }
  paperSize(): { width: number; height: number } { return { ...this._page.paperSize }; }
  pageImageableArea(): { x: number; y: number; width: number; height: number } { return { ...this._page.pageImageableArea }; }
  workbookName(): string { return this._page.workbookName; }
  worksheetName(): string { return this._page.worksheetName; }
  /** @internal */
  _model(): PageModel { return this._page; }
}
