import { placePicture } from '../../designer-shapes.ts';
import { commandData } from '../command-data.ts';
import { sortSelection } from '../sheet-actions.ts';
import {
  applyAutoOutlineCommand,
  applyCircleInvalid,
  applyClearCircles,
  applyDataValidation,
  applyHeaderStyle,
  applyHyperlink,
  applySort,
  applySubtotal,
  applyTableCell,
  removeDuplicateRows,
  removeSubtotals,
  splitTextToColumns,
} from '../data-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { ExtraAction } from './action-handler.ts';

export const applyDataToolCommands: ExtraAction = (d, name, args, _sheet) => {
  switch (name) {
    case 'sortAZData':
      sortSelection(d, true);
      return;
    case 'sortZAData':
      sortSelection(d, false);
      return;
    case 'applySort':
      applySort(d, commandData(args));
      return;
    case 'applyTable':
      applyTableCell(d, commandData(args));
      return;
    case 'applyHyperlink':
      applyHyperlink(d, commandData(args));
      return;
    case 'applyHeaderStyle':
      applyHeaderStyle(d, args);
      return;
    case 'applyDataValidation':
      applyDataValidation(d, commandData(args));
      return;
    case 'removeDuplicatesApply':
      args.result = removeDuplicateRows(d, commandData(args));
      return;
    case 'splitTextToColumns':
      return splitTextToColumns(d, commandData(args), args);
    case 'applySubtotal':
      applySubtotal(d, commandData(args));
      return;
    case 'removeSubtotals':
      removeSubtotals(d);
      return;
    case 'circleInvalidData':
    case 'circleInvalidDataCommand':
      applyCircleInvalid(d);
      return;
    /* TASK 158 (probe-official3): Picture ▸ Place over Cells / Place in Cells run the
     * file picker and insert through the same applyPicture paths; the trial inserts a
     * PICTURE SHAPE ("Picture N", top-left cell + 20 px, native pixel size), not a
     * legacy floating picture — `sheet.pictures` stays empty on both sides. */
    case 'placeOverCells':
      void placePicture(d, 'over');
      return;
    case 'placeInCells':
      void placePicture(d, 'in');
      return;
    case 'clearInvalidCircles':
      applyClearCircles(d);
      return;
    case 'autoOutlineApply':
      applyAutoOutlineCommand(d, commandData(args));
      return;
    default:
      return unhandledAction;
  }
};
