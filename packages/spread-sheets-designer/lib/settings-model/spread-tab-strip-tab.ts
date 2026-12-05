import type { SettingTab } from './types.ts';
import { sr, check, num, pick, action } from './field-builders.ts';
import { TAB_STRIP_POSITION, ALL_SHEETS_LIST } from './field-options.ts';

export const spreadTabStripTab: SettingTab = {
  key: 'tabStrip',
  text: sr('tabStrip'),
  layout: { column: 350, label: 180, editor: 102, combo: 120, row: 29 },
  rows: [
    {
      groups: [
        {
          title: sr('settings'),
          fields: [
            check('tabStripVisible', sr('tabStripVisible')),
            check('newTabVisible', sr('newTabVisible')),
            num('tabStripRatio', sr('tabStripRatio'), {
              min: 1,
              max: 100,
              suffix: '%',
            }),
            num('tabStripWidth', sr('tabStripWidth'), { min: 80 }),
            pick(
              'tabStripPosition',
              sr('tabStripPosition'),
              TAB_STRIP_POSITION,
            ),
            pick(
              'allSheetsListVisible',
              sr('allSheetsListVisible'),
              ALL_SHEETS_LIST,
            ),
          ],
        },
      ],
      right: [{ fields: [check('tabEditable', sr('tabEditable'))] }],
    },
    {
      groups: [
        {
          title: sr('styles'),
          fields: [
            action(
              'defaultSheetTabStyles',
              sr('defaultSheetTabStyles'),
              sr('manageStyle'),
            ),
          ],
        },
      ],
    },
  ],
};
