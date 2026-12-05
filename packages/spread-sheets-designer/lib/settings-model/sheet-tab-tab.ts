import type { SettingTab } from './types.ts';
import { sr, action } from './field-builders.ts';

export const sheetTabTab: SettingTab = {
  key: 'sheetTab',
  text: sr('sheetTab'),
  layout: { column: 710, label: 180, editor: 110, row: 34 },
  rows: [
    {
      groups: [
        {
          fields: [
            { key: 'sheetTabColor', kind: 'color', label: sr('sheetTabColor') },
            action(
              'sheetTabStateStyles',
              sr('sheetTabStateStyles'),
              sr('manageStyle'),
            ),
          ],
        },
      ],
    },
  ],
};
