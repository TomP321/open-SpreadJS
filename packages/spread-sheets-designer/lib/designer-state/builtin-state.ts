import type { DesignerApi as Designer } from '../designer-api.ts';
import type { CommandState } from '../types.ts';
import type { Worksheet, SelectionRange } from '../core-internals.ts';
import { applyFontAndAlignmentState } from './font-and-alignment.ts';
import { applyCellFormatState } from './cell-format.ts';
import { applyUndoState } from './undo-state.ts';
import { applySheetViewState } from './sheet-view.ts';
import { applyPrintState } from './print-state.ts';
import { applyBackgroundState } from './background-state.ts';
import { applyScaleState } from './scale-state.ts';
import { applyCalculationAndFilterState } from './calculation-and-filter.ts';
import { applyNumberFormatState } from './number-format-state.ts';
import { applyGalleryState } from './gallery-state.ts';
import { applyShapeState } from './shape-state.ts';
import { applyViewState } from './view-state.ts';
import { applyProtectionState } from './protection-state.ts';

export function applyBuiltinCommandState(
  commandName: string,
  state: CommandState,
  d: Designer,
  sheet: Worksheet,
  style: Record<string, unknown>,
  format: string,
  span: SelectionRange | null,
  hasBackground: boolean,
): boolean {
  return (
    applyFontAndAlignmentState(commandName, state, style) ||
    applyCellFormatState(commandName, state, d, style, format, span) ||
    applyUndoState(commandName, state, d) ||
    applySheetViewState(commandName, state, d, sheet) ||
    applyPrintState(commandName, state, d, sheet) ||
    applyBackgroundState(commandName, state, sheet, hasBackground) ||
    applyScaleState(commandName, state, d, sheet) ||
    applyCalculationAndFilterState(commandName, state, d, sheet) ||
    applyNumberFormatState(commandName, state, style, format) ||
    applyGalleryState(commandName, state, d) ||
    applyShapeState(commandName, state, d) ||
    applyViewState(commandName, state, d, sheet) ||
    applyProtectionState(commandName, state, sheet, style)
  );
}
