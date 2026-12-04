import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';

export function writeVirtualValues(sheet: Worksheet, from: Range, tr: number, tc: number, boundWrite: boolean): void {
    // TASK 136b: the TASK 134 `styleMap` loop and the TASK 136 materialise loop above are the
    // same feature measured on the official twice. The fresh probe (`.probe/t136b/probe1.mjs`,
    // P7) shows the target style carries the cell-level defaults (hAlign 3 / vAlign 0 /
    // themeFont Body / imeMode 1) over a style-only copy too, so the materialise loop is the
    // correct one and the plain-clone loop is dropped (it also ran AFTER the source cells were
    // cleared on a move, which erased the raw style record on the cut+paste path).
    if (boundWrite) {
      // TASK 134 (`boundCopy`): read the VIRTUAL value of every source cell and write it
      // through the binding onto the target (the trial's copy changes the record field).
      sheet.suspendCalcService();
      try {
        for (let r = from.row; r < from.row + from.rowCount; r++)
          for (let c = from.col; c < from.col + from.colCount; c++) {
            const v = sheet.getValue(r, c);
            if (v === null || v === undefined) continue;
            sheet.setValue(tr + r - from.row, tc + c - from.col, v);
          }
      } finally {
        sheet.resumeCalcService();
      }
    }
}
