import type { SettingTab } from './types.ts';
import { sr, check, num } from './field-builders.ts';
import { SELECTION_POLICY } from './field-options.ts';

export const sheetGeneralTab: SettingTab = {
  key: 'general',
  text: sr('general'),
  layout: { column: 290, label: 180, editor: 72, row: 26 },
  rows: [
    {
      groups: [
        {
          fields: [
            num('colCount', sr('colCount'), { min: 0 }),
            num('rowCount', sr('rowCount'), { min: 0 }),
            num('frozenColumnCount', sr('frozenColumnCount'), { min: 0 }),
            num('frozenLeftColumn', sr('frozenLeftColumn'), {
              min: 0,
              indent: true,
            }),
            num('frozenRowCount', sr('frozenRowCount'), { min: 0 }),
            num('frozenTopRow', sr('frozenTopRow'), { min: 0, indent: true }),
            num('frozenTrailingColumnCount', sr('frozenTrailingColumnCount'), {
              min: 0,
              max: 100,
            }),
            {
              key: 'frozenTrailingColumnStickToEdge',
              kind: 'checkbox',
              label: sr('stickToEdge'),
              indent: true,
            },
            num('frozenTrailingRowCount', sr('frozenTrailingRowCount'), {
              min: 0,
              max: 100,
            }),
            {
              key: 'frozenTrailingRowStickToEdge',
              kind: 'checkbox',
              label: sr('stickToEdge'),
              indent: true,
            },
          ],
        },
      ],
      right: [
        {
          title: sr('selectionPolicy'),
          bordered: true,
          fields: [
            {
              key: 'selectionPolicy',
              kind: 'radio',
              label: '',
              options: SELECTION_POLICY,
              columns: 1,
            },
          ],
        },
        {
          fields: [
            check('allowCellOverflow', sr('allowCellOverflow')),
            check('showZeros', sr('showZeros')),
            check('addColumnButtonVisible', sr('addColumnButtonVisible')),
            check('addRowButtonVisible', sr('addRowButtonVisible')),
            check('rightToLeft', sr('rightToLeft')),
          ],
        },
      ],
    },
  ],
};
