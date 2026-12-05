import type { IButtonGroup } from '../types.ts';
import { commandId, directionGroup, dropdown } from './builders.ts';

export const editingGroup: IButtonGroup = {
  label: 'Editing',
  thumbnailClass: 'ribbon-thumbnail-editing',
  thumbnailGroupId: 'ribbon-thumbnail-editing',
  commandGroup: {
    children: [
      directionGroup('vertical', [
        dropdown('editingAutoSum', [
          // TASK 153 (menu label pair): the trial's first AutoSum-list row is "Sum" (both dropdowns).
          commandId('sum'),
          commandId('average'),
          commandId('countNumbers'),
          commandId('max'),
          commandId('min'),
        ]),
        dropdown('editingFillDown', [
          commandId('down'),
          commandId('right'),
          commandId('up'),
          commandId('left'),
          commandId('series'),
        ]),
        dropdown('clear', [
          commandId('clearAll'),
          commandId('clearFormat'),
          commandId('clearContent'),
          commandId('clearComments'),
        ]),
      ]),
      dropdown('editingSortFilter', [
        commandId('sortAZ'),
        commandId('sortZA'),
        commandId('customSortEditing'),
        commandId('setFilter'),
        commandId('clearFilter'),
        commandId('reapplyFilter'),
      ]),
      dropdown('editingFind', [
        commandId('find'),
        commandId('replace'),
        commandId('goto'),
        commandId('gotoSpecial'),
      ]),
    ],
  },
};
