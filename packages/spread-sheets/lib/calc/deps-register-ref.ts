import type { CalcEngine, FormulaCell } from './engine.ts';
import type { RefNode } from './parser.ts';

export function registerRef(engine: CalcEngine, cell: FormulaCell, node: RefNode, baseRow?: number, baseCol?: number): void {
    if (node.external) {
      engine.registerExternalReference(cell, node);
      return;
    }
    let sheet = cell.sheet;
    if (node.sheet) {
      const found = engine.sheetFromName(node.sheet);
      if (!found) return;
      sheet = found;
    }
    const r1c1 = engine.isR1C1();
    const originRow = baseRow ?? cell.row;
    const originCol = baseCol ?? cell.col;
    let r1 = node.r1Rel && r1c1 ? originRow + node.r1 : node.r1;
    let c1 = node.c1Rel && r1c1 ? originCol + node.c1 : node.c1;
    let r2 = node.r2Rel && r1c1 ? originRow + node.r2 : node.r2;
    let c2 = node.c2Rel && r1c1 ? originCol + node.c2 : node.c2;
    switch (true) {
      case Boolean(node.wholeRow):
        c1 = 0;
        c2 = Math.max(0, sheet.getColumnCount() - 1);
        break;
      case Boolean(node.wholeCol):
        r1 = 0;
        r2 = Math.max(0, sheet.getRowCount() - 1);
        break;
      case Boolean(node.rowOnly):
        c1 = 0;
        c2 = Math.max(0, sheet.getColumnCount() - 1);
        break;
      case Boolean(node.colOnly):
        r1 = 0;
        r2 = Math.max(0, sheet.getRowCount() - 1);
        break;
    }
    if (r1 > r2) [r1, r2] = [r2, r1];
    if (c1 > c2) [c1, c2] = [c2, c1];
    if (r1 < 0 || c1 < 0) return;
    let whole: 'col' | 'row' | undefined;
    if (node.wholeCol || node.colOnly) whole = 'col';
    else if (node.wholeRow || node.rowOnly) whole = 'row';
    engine.addRangeDependency(cell, sheet, r1, c1, r2, c2, whole);
}
