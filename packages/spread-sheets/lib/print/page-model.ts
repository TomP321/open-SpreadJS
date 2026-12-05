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
 * Snapshot della geometria della pagina restituito dagli helper di paginazione a runtime.
 * Dimensioni e offset sono in pixel CSS, non in centesimi di pollice come PaperSize.
 */
export class SheetPageInfo {
  constructor(private _page: PageModel) {}
  /** Dimensioni del contenuto della pagina, incluse le fasce riservate alle intestazioni di riga e colonna. */
  getPageSize(): { width: number; height: number } {
    const { rowPage, columnPage } = this._page;
    return {
      width: columnPage.contentSize + columnPage.headerSize,
      height: rowPage.contentSize + rowPage.headerSize,
    };
  }
  sheetIndex(): number {
    return this._page.sheetIndex;
  }
  /** Numero di pagina visualizzato, tenendo conto di firstPageNumber. */
  pageNumber(): number {
    return this._page.pageNumber;
  }
  columnPageIndex(): number {
    return this._page.columnPageIndex;
  }
  rowPageIndex(): number {
    return this._page.rowPageIndex;
  }
  /** Posizione della pagina nel foglio, a partire da 1, indipendente da firstPageNumber. */
  pageNumberInSheet(): number {
    return this._page.pageNumberInSheet;
  }
  columnPageIndexInSheet(): number {
    return this._page.columnPageIndexInSheet;
  }
  rowPageIndexInSheet(): number {
    return this._page.rowPageIndexInSheet;
  }
  /** Descrizione indipendente della fascia di colonne con estremi inclusivi e indici da zero. */
  columnPage(): AxisPageModel {
    return { ...this._page.columnPage };
  }
  /** Descrizione indipendente della fascia di righe con estremi inclusivi e indici da zero. */
  rowPage(): AxisPageModel {
    return { ...this._page.rowPage };
  }
  paperSize(): { width: number; height: number } {
    return { ...this._page.paperSize };
  }
  pageImageableArea(): { x: number; y: number; width: number; height: number } {
    return { ...this._page.pageImageableArea };
  }
  workbookName(): string {
    return this._page.workbookName;
  }
  worksheetName(): string {
    return this._page.worksheetName;
  }
  /** @internal */
  _model(): PageModel {
    return this._page;
  }
}
