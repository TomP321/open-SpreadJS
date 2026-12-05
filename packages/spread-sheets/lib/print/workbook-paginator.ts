import type { Workbook } from '../workbook.ts';
import { WorksheetPaginator } from './worksheet-paginator.ts';
import type { SheetPageInfo } from './page-model.ts';

/**
 * Raccoglie la geometria delle pagine nell’ordine dei fogli del workbook. Il filtro corrente omette i fogli
 * con visible() pari a 0; include ancora veryHidden (2).
 * Chiama paginate() per creare o aggiornare lo snapshot; i filtri pageRange
 * sono applicati durante la stampa/esportazione, non da questo helper disponibile solo a runtime.
 */
export class WorkbookPaginator {
  private _workbook: Workbook;
  private _paginators: WorksheetPaginator[] = [];
  private _flat: SheetPageInfo[] = [];
  constructor(workbook: Workbook) {
    this._workbook = workbook;
  }
  paginate(): void {
    this._paginators = [];
    this._flat = [];
    const workbook = this._workbook;
    const count = workbook.getSheetCount();
    for (let i = 0; i < count; i++) {
      const sheet = workbook.getSheet(i);
      if (!sheet || sheet.visible() === 0) continue;
      const paginator = new WorksheetPaginator(sheet);
      paginator.paginate();
      this._paginators[i] = paginator;
      for (let p = 0; p < paginator.pageCount(); p++)
        this._flat.push(paginator.getPage(p)!);
    }
  }
  pageCount(): number {
    return this._flat.length;
  }
  /** Legge per posizione da zero nell’elenco complessivo delle pagine. */
  getPage(index: number): SheetPageInfo | undefined {
    return this._flat[index];
  }
  /** Legge per indice del foglio nel workbook, a partire da zero; null per un foglio omesso. */
  getSheetPaginator(index: number): WorksheetPaginator | null {
    return this._paginators[index] ?? null;
  }
}
