import type { Worksheet } from '../worksheet.ts';
import { PRINT_AREA_NAME, printAreaFormula } from '../print.ts';

export function _setPrintAreaRange(sheet: Worksheet, row1: number, col1: number, row2: number, col2: number): void {
    sheet.addCustomName(
      PRINT_AREA_NAME,
      printAreaFormula(sheet.name(), row1, col1, row2, col2),
      0,
      0,
      undefined,
      false,
    );
    sheet.invalidateLayout();
}

export function _clearPrintAreaName(sheet: Worksheet, ): void {
    if (sheet.names.has(PRINT_AREA_NAME.toLowerCase())) {
      sheet.removeCustomName(PRINT_AREA_NAME);
      sheet.invalidateLayout();
    }
}
