import { RefNode } from './parser.ts';
import type { FormulaCell } from './engine-types.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineExternalReferencesMethods {
  /**
   * Records that a formula reads a range of another workbook
   * (`=[Book1.xlsx]Sheet1!A1:B2`), the way the trial lists it in
   * `Workbook.getExternalReferences`.
   */
  registerExternalReference(cell: FormulaCell, node: RefNode): void;
  /** Loaded values of one sheet of a referenced workbook. */
  externalValues(
    name: string,
    sheetName: string,
  ): Map<number, Map<number, unknown>> | undefined;
  /** Marks the formulas that read a workbook whose values just changed. */
  externalValuesChanged(name: string): void;
}

export const engineExternalReferencesMethods: EngineExternalReferencesMethods &
  ThisType<CalcEngine> = {
  registerExternalReference(cell: FormulaCell, node: RefNode): void {
    const external = node.external;
    if (!external) return;
    const store = this.workbook._externalReferences();
    if (!store) return;
    const wholeColumn = Boolean(node.wholeCol || node.colOnly);
    const wholeRowFlag = Boolean(node.wholeRow || node.rowOnly);
    store.registerItem(external.name, external.path, external.sheet, {
      target: { row: cell.row, col: cell.col, sheetName: cell.sheet.name() },
      source: {
        row: wholeColumn ? -1 : node.r1,
        col: wholeRowFlag ? -1 : node.c1,
        rowCount: wholeColumn ? -1 : node.r2 - node.r1 + 1,
        colCount: wholeRowFlag ? -1 : node.c2 - node.c1 + 1,
        sheetName: external.sheet,
      },
    });
  },

  externalValues(
    name: string,
    sheetName: string,
  ): Map<number, Map<number, unknown>> | undefined {
    return this.workbook._externalReferences()?.sheetValues(name, sheetName);
  },

  externalValuesChanged(name: string): void {
    const store = this.workbook._externalReferences();
    if (!store) return;
    for (const entry of store.entries()) {
      if (entry.name !== name) continue;
      for (const item of entry.items) {
        const sheet = this.sheetFromName(item.target.sheetName);
        if (!sheet) continue;
        this.pending.push({
          sheet,
          row: item.target.row,
          col: item.target.col,
        });
      }
    }
  },
};
