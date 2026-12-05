import type { Workbook } from '../workbook.ts';
import { WorksheetPaginator } from './worksheet-paginator.ts';
import type { SheetPageInfo } from './page-model.ts';

/**
 * Collects page geometry in workbook order. The current filter omits sheets
 * whose visible() value is 0; veryHidden (2) is still included.
 * Call paginate() to create or refresh the snapshot; pageRange filters
 * are applied by the print/export pipeline, not this runtime-only helper.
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
      for (let p = 0; p < paginator.pageCount(); p++) this._flat.push(paginator.getPage(p)!);
    }
  }
  pageCount(): number { return this._flat.length; }
  /** Read by zero-based position in the combined page list. */
  getPage(index: number): SheetPageInfo | undefined { return this._flat[index]; }
  /** Read by zero-based workbook sheet index; null for an omitted sheet. */
  getSheetPaginator(index: number): WorksheetPaginator | null { return this._paginators[index] ?? null; }
}
