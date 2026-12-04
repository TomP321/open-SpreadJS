import { GC as Enums } from './generated/enums.ts';
import { sheetControls } from './namespace-sheet-controls.ts';
import { sheetObjects } from './namespace-sheet-objects.ts';
import { sheetModel } from './namespace-sheet-model.ts';
import { sheetThreadedComments } from './namespace-sheet-threaded-comments.ts';
import { sheetTables } from './namespace-sheet-tables.ts';
import { sheetConditionalFormatting } from './namespace-sheet-conditional-formatting.ts';
import { sheetValidation } from './namespace-sheet-validation.ts';
import { sheetCellTypes } from './namespace-sheet-cell-types.ts';
import { sheetTools } from './namespace-sheet-tools.ts';
export function createSheetsNamespace() {
  return {
    ...Enums.Spread.Sheets,
    ...sheetControls(),
    ...sheetObjects(),
    ...sheetModel(),
    ...sheetThreadedComments(),
    ...sheetTables(),
    ...sheetConditionalFormatting(),
    ...sheetValidation(),
    ...sheetCellTypes(),
    ...sheetTools(),
  };
}
