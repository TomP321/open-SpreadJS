import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  executeContextualCommand,
  isContextualCommand,
} from '../contextual-actions.ts';
import { executePivotCommand, isPivotCommand } from '../pivot-designer.ts';
import { executeCellAndPageDialog } from './cell-and-page-dialogs.ts';
import { executeNameAndCellState } from './name-and-cell-state.ts';
import { executeInsertAndChartDialog } from './insert-and-chart-dialogs.ts';
import { executeFormatDialog } from './format-dialogs.ts';
import { executeEditingDialog } from './editing-dialogs.ts';
import { executeStyleGallery } from './style-gallery.ts';
import { executeCellType } from './cell-types.ts';
import { executeUndoAndTable } from './undo-and-table.ts';
import { executeDrawTool } from './draw-tools.ts';
import { executeSparklineDialog } from './sparkline-dialogs.ts';
import { executeDrawGallery } from './draw-gallery.ts';
import { executeShape } from './shape-commands.ts';
import { executeClipboardAndSheet } from './clipboard-and-sheet.ts';
import { executePanelAndName } from './panel-and-name.ts';
import { executeDataTool } from './data-tools.ts';
import { executeOutlineAndValidation } from './outline-and-validation.ts';
import { executeViewAndDimensions } from './view-and-dimensions.ts';
import { executeProtection } from './protection.ts';
import { executeComment } from './comments.ts';
import { executeThemeAndPrint } from './theme-and-print.ts';
import { executeSettings } from './settings.ts';

/* TASK 75: `propertyName` distinguishes the ribbon path (the controls pass the command
 * name) from a bare `getCommand(name).execute(designer)` — several trial commands are
 * no-ops or apply directly on the bare path (the Cell Types gallery). TASK 84 R1 removed
 * the one Remove Duplicates exception: every path opens the dialog, like the live trial. */
export function executeDesignerSpecial(
  d: Designer,
  name: string,
  value: unknown,
  _propertyName?: string,
): boolean {
  // PivotTable UI commands (TASK 47): dialogs, panel toggle and Analyze/Design actions.
  if (isPivotCommand(name)) return executePivotCommand(d, name, value);
  // Contextual-tab commands (TASK 74): Table Design / Chart Design / Sparkline.
  if (isContextualCommand(name))
    return executeContextualCommand(d, name, value);
  return (
    executeCellAndPageDialog(d, name, value) ||
    executeNameAndCellState(d, name) ||
    executeInsertAndChartDialog(d, name) ||
    executeFormatDialog(d, name) ||
    executeEditingDialog(d, name) ||
    executeStyleGallery(d, name) ||
    executeCellType(d, name) ||
    executeUndoAndTable(d, name, value) ||
    executeDrawTool(d, name) ||
    executeSparklineDialog(d, name) ||
    executeDrawGallery(d, name, value) ||
    executeShape(d, name, value) ||
    executeClipboardAndSheet(d, name) ||
    executePanelAndName(d, name) ||
    executeDataTool(d, name) ||
    executeOutlineAndValidation(d, name) ||
    executeViewAndDimensions(d, name) ||
    executeProtection(d, name) ||
    executeComment(d, name) ||
    executeThemeAndPrint(d, name) ||
    executeSettings(d, name)
  );
}
