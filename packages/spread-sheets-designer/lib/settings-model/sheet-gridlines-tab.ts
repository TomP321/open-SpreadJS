import type { SettingTab } from './types.ts';
import { sr, check } from './field-builders.ts';

export const sheetGridlinesTab: SettingTab = {
  key: 'gridlines',
  text: sr('gridLines'),
  // TASK 111: trial puts `Gridline Color` right after a 200px band (combo at dialog x=324).
  layout: { column: 200, label: 100, editor: 150, row: 34 },
  rows: [
    {
      groups: [
        {
          fields: [
            check('showHorizontalGridline', sr('showHorizontalGridline')),
            check('showVerticalGridline', sr('showVerticalGridline')),
          ],
        },
      ],
      right: [
        {
          fields: [
            { key: 'gridlineColor', kind: 'color', label: sr('gridlineColor') },
          ],
        },
      ],
    },
  ],
};
