import type { Workbook } from '../workbook.ts';
import { WorksheetPaginator } from './worksheet-paginator.ts';
import type { SheetPageInfo } from './page-model.ts';

/** Paginates every visible sheet of a workbook in sheet order. */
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
      for (let p = 0; p < paginator.pageCount(); p++) this._flat.push(paginator.getPage(p)!);
    }
  }
  pageCount(): number { return this._flat.length; }
  getPage(index: number): SheetPageInfo | undefined { return this._flat[index]; }
  getSheetPaginator(index: number): WorksheetPaginator | null { return this._paginators[index] ?? null; }
}
