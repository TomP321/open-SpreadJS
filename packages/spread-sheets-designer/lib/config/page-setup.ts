import type { ICommandGroup } from '../types.ts';
import { commandId, directionGroup, dropdown } from './builders.ts';

export const pageSetupGroup: ICommandGroup = {
  children: [
    directionGroup('horizontal', [
      dropdown('margins', [
        commandId('marginSelector'),
        commandId('separator'),
        commandId('customMargins'),
      ]),
      dropdown('orientation', [
        commandId('orientationPortrait'),
        commandId('orientationLandscape'),
      ]),
      dropdown('paperSize', [commandId('paperKindSelector')]),
      dropdown('printArea', [
        commandId('setPrintArea'),
        commandId('clearPrintArea'),
      ]),
      dropdown('breaks', [
        commandId('insertPageBreak'),
        commandId('removePageBreak'),
        commandId('separator'),
        commandId('resetAllPageBreaks'),
      ]),
      commandId('printTitles'),
    ]),
  ],
};
