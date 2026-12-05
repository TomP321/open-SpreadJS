import type { IButtonGroup } from '../types.ts';
import { commandId, dropdown } from './builders.ts';
import { conditionalFormatMenu } from './conditional-format.ts';

export const stylesGroup: IButtonGroup = {
  label: 'Styles',
  thumbnailClass: 'ribbon-thumbnail-styles',
  thumbnailGroupId: 'ribbon-thumbnail-styles',
  commandGroup: {
    children: [
      conditionalFormatMenu,
      dropdown(
        'formatTable2',
        [
          commandId('formatTableListContent'),
          commandId('separator'),
          commandId('newTableStyle'),
          commandId('clearTableStyle'),
        ],
        { keyTip: 'T', dropdownMaxWidth: 510 },
      ),
      dropdown(
        'cellStyles',
        [
          commandId('cellStylesListContent'),
          commandId('separator'),
          commandId('newCellStyle'),
          commandId('separator'),
          commandId('manageCellState'),
        ],
        { dropdownMaxWidth: 634 },
      ),
      dropdown(
        'namedCellTemplates',
        [commandId('namedCellTemplatesListContent')],
        {
          dropdownMaxWidth: 634,
        },
      ),
      dropdown('cellEditors', [
        dropdown('cellType', [
          commandId('ribbonButtonButtonCellType'),
          commandId('checkboxCellType'),
          commandId('comboBoxCellType'),
          commandId('fileUploadCellType'),
          commandId('hyperlinkCellType'),
          commandId('rangeTemplateCellType'),
          commandId('dataObjectCellType'),
          commandId('separator'),
          commandId('diagonalCellType'),
          commandId('checkboxListCellType'),
          commandId('radioListCellType'),
          commandId('buttonListCellType'),
          commandId('separator'),
          commandId('clearCellType'),
        ]),
        dropdown('cellDropdowns', [
          commandId('calculatorCellType'),
          commandId('colorPickerCellType'),
          commandId('dateTimePickerCellType'),
          commandId('listCellType'),
          commandId('monthPickerCellType'),
          commandId('sliderCellType'),
          commandId('timePickerCellType'),
          commandId('workflowList'),
          commandId('multiColumnPicker'),
          commandId('separator'),
          commandId('clearCellDropdown'),
        ]),
      ]),
    ],
  },
};
