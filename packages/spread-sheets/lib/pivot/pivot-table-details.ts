import type { PivotTableState } from './pivot-table-state.ts';
export const pivotDetailsMethods = {
  /** @internal double-click drill-down (TASK 42 item 2): writes the details
   * of a data cell into a new worksheet, like the trial's show-details. */
  _showDetails(row: number, col: number): boolean {
    const cell = this.cellAt(row, col);
    if (!cell?.node) return false;
    const details = this.getPivotDetails(cell.node.fieldInfos);
    if (!details || !details.length) return false;
    // The pivot sheet exposes a minimal parent type; drill-down uses the workbook surface at runtime.
    const wb = this.sheet.parent as unknown as
      | {
          addSheet(index: number): void;
          getSheet(index: number): {
            name(n: string): void;
            setArray(r: number, c: number, data: unknown[][]): void;
          } | null;
          getActiveSheetIndex(): number;
          setActiveSheet?(index: number): void;
          getSheetFromName(name: string): unknown;
        }
      | undefined;
    if (!wb?.addSheet) return false;
    const lastItem = String(
      cell.node.fieldInfos[cell.node.fieldInfos.length - 1]?.fieldItem ??
        this.pivotName,
    );
    let name = `${lastItem} Details`;
    for (let n = 2; wb.getSheetFromName(name); n++)
      name = `${lastItem} Details ${n}`;
    let at = -1;
    for (let i = 0; i < 512; i++) {
      const candidate: unknown = wb.getSheet(i);
      if (!candidate) break;
      if (candidate === this.sheet) {
        at = i;
        break;
      }
    }
    const index = (at >= 0 ? at : wb.getActiveSheetIndex()) + 1;
    wb.addSheet(index);
    const sheet = wb.getSheet(index);
    if (!sheet) return false;
    sheet.name(name);
    sheet.setArray(0, 0, details);
    wb.setActiveSheet?.(index);
    return true;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotDetailsApi {
  /** @internal double-click drill-down (TASK 42 item 2): writes the details
   * of a data cell into a new worksheet, like the trial's show-details. */
  _showDetails(row: number, col: number): boolean;
}
