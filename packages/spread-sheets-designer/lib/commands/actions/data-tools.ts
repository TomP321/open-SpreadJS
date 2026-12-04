import { placePicture } from '../../designer-shapes.ts';
import { sortSelection } from '../sheet-actions.ts';
import { applyAutoOutlineCommand, applyCircleInvalid, applyClearCircles, applyDataValidation, applyHeaderStyle, applyHyperlink, applySort, applySubtotal, applyTableCell, removeDuplicateRows, removeSubtotals, splitTextToColumns } from '../data-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyDataToolCommands: ExtraAction = (d, name, args, _sheet) => {
  switch (name) {
    case 'sortAZData': sortSelection(d, true); return;
    case 'sortZAData': sortSelection(d, false); return;
    case 'applySort': applySort(d, (args.data ?? {}) as Record<string, unknown>); return;
    case 'applyTable': applyTableCell(d, (args.data ?? {}) as Record<string, unknown>); return;
    case 'applyHyperlink': applyHyperlink(d, (args.data ?? {}) as Record<string, unknown>); return;
    case 'applyHeaderStyle': applyHeaderStyle(d, args); return;
    case 'applyDataValidation': applyDataValidation(d, (args.data ?? {}) as Record<string, unknown>); return;
    case 'removeDuplicatesApply': args.result = removeDuplicateRows(d, (args.data ?? {}) as Record<string, unknown>); return;
    case 'splitTextToColumns': return splitTextToColumns(d, (args.data ?? {}) as Record<string, unknown>, args);
    case 'applySubtotal': applySubtotal(d, (args.data ?? {}) as Record<string, unknown>); return;
    case 'removeSubtotals': removeSubtotals(d); return;
    case 'circleInvalidData': case 'circleInvalidDataCommand': applyCircleInvalid(d); return;
    /* TASK 158 (probe-official3): Picture ▸ Place over Cells / Place in Cells run the
     * file picker and insert through the same applyPicture paths; the trial inserts a
     * PICTURE SHAPE ("Picture N", top-left cell + 20 px, native pixel size), not a
     * legacy floating picture — `sheet.pictures` stays empty on both sides. */
    case 'placeOverCells': void placePicture(d, 'over'); return;
    case 'placeInCells': void placePicture(d, 'in'); return;
    case 'clearInvalidCircles': applyClearCircles(d); return;
    case 'autoOutlineApply': applyAutoOutlineCommand(d, (args.data ?? {}) as Record<string, unknown>); return;
    default: return unhandledAction;
  }
};
