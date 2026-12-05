import type { Worksheet } from '../worksheet.ts';
import { SheetPageInfo, type PageModel } from './page-model.ts';
import { pageGeometry } from './page-geometry.ts';
import { paginateAxes } from './page-axes.ts';
import { appendPageModels } from './page-order.ts';

/**
 * Calcola la geometria delle pagine dal PrintInfo e dalle dimensioni correnti del foglio.
 * Chiama di nuovo paginate() dopo aver modificato il foglio o le sue impostazioni di stampa.
 * Helper disponibile solo a runtime; non fa parte del contratto delle dichiarazioni pubblicate.
 */
export class WorksheetPaginator {
  private _sheet: Worksheet;
  private _pages: SheetPageInfo[] = [];
  private _raw: PageModel[] = [];
  private _vertical = 0;
  private _horizontal = 0;
  private _zoomV = 1;
  private _zoomH = 1;
  constructor(sheet: Worksheet) {
    this._sheet = sheet;
  }
  sheetIndex(): number {
    const parent = this._sheet.parent;
    return parent ? parent.sheets.indexOf(this._sheet) : 0;
  }
  verticalPageCount(): number {
    return this._vertical;
  }
  horizontalPageCount(): number {
    return this._horizontal;
  }
  verticalZoomFactor(): number {
    return this._zoomV;
  }
  horizontalZoomFactor(): number {
    return this._zoomH;
  }
  pageCount(): number {
    return this._pages.length;
  }
  /** Legge una pagina per posizione da zero, oppure undefined fuori dall’intervallo calcolato. */
  getPage(index: number): SheetPageInfo | undefined {
    return this._pages[index];
  }
  /** @internal raw page models for the print document and print line. */
  _models(): PageModel[] {
    return this._raw;
  }

  /** Ricostruisce l’elenco delle pagine; un foglio senza contenuto stampabile non produce pagine. */
  paginate(): void {
    this._pages = [];
    this._raw = [];
    const sheet = this._sheet;
    const pi = sheet.printInfo();
    const geometry = pageGeometry(pi);
    const bounds = pi._contentBounds(sheet);
    if (!bounds) {
      // Reference (TASK 117 probe m): a sheet with no printable content answers
      // zero pages, not one blank page.
      this._vertical = 0;
      this._horizontal = 0;
      return;
    }
    const axes = paginateAxes(sheet, pi, bounds, geometry.area);
    const { rowSplit, colSplit, scale, base } = axes;
    this._vertical = rowSplit.starts.length;
    this._horizontal = colSplit.starts.length;
    this._zoomV = scale / base;
    this._zoomH = scale / base;
    appendPageModels(
      this._raw,
      sheet,
      () => this.sheetIndex(),
      pi,
      geometry,
      axes,
    );
    this._pages = this._raw.map((p) => new SheetPageInfo(p));
  }
}
