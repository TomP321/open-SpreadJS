import { applyBorder, mergeCenter, unmerge } from '../style-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyBorderMergeCommands: BuiltinAction = (
  d,
  name,
  _args,
  _sheet,
  _value,
) => {
  switch (name) {
    case 'allBorder':
    case 'outsideBorder':
    case 'thickBoxBorder':
    case 'bottomBorder':
    case 'topBorder':
    case 'leftBorder':
    case 'rightBorder':
    case 'noBorder':
    case 'bottomDoubleBorder':
    case 'thickBottomBorder':
    case 'topBottomBorder':
    case 'topThickBottomBorder':
    case 'topDoubleBottomBorder':
      applyBorder(d, name);
      return;
    /* TASK 135 battery (mergeCenter wb.spans + postState.checked): the main Merge &
     * Center button DOES merge + centre on a bare execute (it was wrongly listed as an
     * inert parent since TASK 75 — the trial applies the 5x3 span and flips checked). */
    case 'mergeCenter':
      mergeCenter(d, 'center');
      return;
    case 'mergeCenterButton':
      mergeCenter(d, 'center');
      return;
    case 'mergeCells':
      mergeCenter(d, 'merge');
      return;
    case 'mergeAcross':
      mergeCenter(d, 'across');
      return;
    case 'unMergeCells':
      unmerge(d);
      return;
    default:
      return unhandledAction;
  }
};
