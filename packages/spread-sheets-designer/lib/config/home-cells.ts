import type { IButtonGroup } from '../types.ts';
import { commandId, dropdown } from './builders.ts';

export const cellsGroup: IButtonGroup = {
  label: 'Cells',
  thumbnailClass: 'ribbon-thumbnail-cells',
  thumbnailGroupId: 'ribbon-thumbnail-cells',
  commandGroup: {
    children: [
      dropdown('cellsInsert', [
        commandId('insertCells'),
        commandId('separator'),
        commandId('insertSheetRows'),
        commandId('insertSheetColumns'),
        commandId('separator'),
        commandId('insertSheet'),
      ]),
      dropdown('cellsDelete', [
        commandId('deleteCells'),
        commandId('separator'),
        commandId('deleteSheetRows'),
        commandId('deleteSheetColumns'),
        commandId('separator'),
        commandId('deleteSheet'),
      ]),
      dropdown('cellsFormat', [
        commandId('cellFormatRowHeight'),
        commandId('autoFitRowHeight'),
        commandId('defaultRowHeight'),
        commandId('separator'),
        commandId('cellFormatColumnWidth'),
        commandId('autoFitColumnWidth'),
        commandId('defaultColumnWidth'),
        commandId('separator'),
        commandId('hideRows'),
        commandId('hideColumns'),
        commandId('unHideRows'),
        commandId('unHideColumns'),
        commandId('separator'),
        commandId('headers'),
        commandId('separator'),
        commandId('cellFormatProtectSheet'),
        commandId('unProtectSheet'),
        commandId('lockCells'),
        commandId('unLockCells'),
      ]),
    ],
  },
};
