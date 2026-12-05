import type { IButtonGroup } from '../types.ts';
import { commandId, directionGroup } from './builders.ts';

export const undoGroup: IButtonGroup = {
  label: 'Undo',
  thumbnailClass: 'ribbon-thumbnail-undoredo',
  thumbnailGroupId: 'ribbon-thumbnail-undoredo',
  commandGroup: {
    children: [
      {
        direction: 'vertical',
        className: 'gc-designer-ribbon-undo-redo-btn',
        children: [commandId('undo'), commandId('redo')],
      },
      directionGroup('vertical', [
        commandId('undoList'),
        commandId('redoList'),
      ]),
    ],
  },
};
