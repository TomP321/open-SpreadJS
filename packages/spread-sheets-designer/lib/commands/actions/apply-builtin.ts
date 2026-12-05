import type { DesignerApi as Designer } from '../../designer-api.ts';
import { activeSheet } from '../base.ts';
import { applyFontCommands } from './font.ts';
import { applyAlignmentCommands } from './alignment.ts';
import { applyNumberFormatCommands } from './number-format.ts';
import { applyBorderMergeCommands } from './borders-merge.ts';
import { applyCellStructureCommands } from './cell-structure.ts';
import { applyHyperlinkCommands } from './hyperlinks.ts';
import { applySheetTabCommands } from './sheet-tab.ts';
import { applyTableStructureCommands } from './table-structure.ts';
import { applyTableDesignCommands } from './table-design.ts';
import { applySheetEditingCommands } from './sheet-editing.ts';
import { applyAutoSumCommands } from './auto-sum.ts';
import { applyFillClipboardCommands } from './fill-clipboard.ts';
import { applyConditionalFormatCommands } from './conditional-format.ts';
import { applyCellValueStyleCommands } from './cell-value-style.ts';
import { applyHistoryCommands } from './history.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';
import { applyExtra } from './apply-extra.ts';

const builtinActions: BuiltinAction[] = [
  applyFontCommands,
  applyAlignmentCommands,
  applyNumberFormatCommands,
  applyBorderMergeCommands,
  applyCellStructureCommands,
  applyHyperlinkCommands,
  applySheetTabCommands,
  applyTableStructureCommands,
  applyTableDesignCommands,
  applySheetEditingCommands,
  applyAutoSumCommands,
  applyFillClipboardCommands,
  applyConditionalFormatCommands,
  applyCellValueStyleCommands,
  applyHistoryCommands,
];

/** Applies an action directly. Undo/redo snapshots are handled by the designer. */
export function applyBuiltin(
  d: Designer,
  name: string,
  args: Record<string, unknown> = {},
): boolean | void {
  const value = args.value;
  const sheet = activeSheet(d);
  for (const apply of builtinActions) {
    const result = apply(d, name, args, sheet, value);
    if (result !== unhandledAction) return result;
  }
  return applyExtra(d, name, args);
}
