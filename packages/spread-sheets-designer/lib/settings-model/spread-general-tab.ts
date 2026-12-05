import type { SettingTab } from './types.ts';
import { sr, check, num, pick, action } from './field-builders.ts';
import { DRAG_HEADER, RESIZE_MODE } from './field-options.ts';

export const spreadGeneralTab: SettingTab = {
  key: 'general',
  text: sr('general'),
  layout: { column: 270, label: 125, editor: 102, combo: 120 },
  rows: [
    {
      groups: [
        {
          title: sr('settings'),
          fields: [
            check('allowUserDragDrop', sr('allowUserDragDrop')),
            check('allowUserDragFill', sr('allowUserDragFill')),
            check('allowUndo', sr('allowUndo')),
            check('allowUserDragMerge', sr('allowUserDragMerge')),
            check('allowAutoCreateHyperlink', sr('allowAutoCreateHyperlink')),
            check(
              'allowAutoExtendFilterRange',
              sr('allowAutoExtendFilterRange'),
            ),
            check('formulaFormatHint', sr('formulaFormatHint')),
            pick(
              'allowDragHeaderToMove',
              sr('allowDragHeaderToMove'),
              DRAG_HEADER,
            ),
            pick('rowResizeMode', sr('rowResizeMode'), RESIZE_MODE),
            pick('columnResizeMode', sr('columnResizeMode'), RESIZE_MODE),
            action(
              'builtInFileIcons',
              sr('builtInFileIcons'),
              sr('manageIcons'),
            ),
          ],
        },
      ],
      right: [
        {
          fields: [
            check('allowUserEditFormula', sr('allowUserEditFormula')),
            check('allowUserZoom', sr('allowUserZoom')),
            check('allowDynamicArray', sr('allowDynamicArray')),
            check('allowInvalidFormula', sr('allowInvalidFormula')),
            check('enableAccessibility', sr('enableAccessibility')),
            check('scrollByPixel', sr('scrollByPixel')),
            num('scrollPixel', sr('scrollPixel'), { min: 1 }),
            check('dynamicReferences', sr('dynamicReferences')),
            num('maxUndoRedoStackSize', sr('maxUndoRedoStackSize'), {
              max: 2147483647,
            }),
          ],
        },
      ],
    },
  ],
};
