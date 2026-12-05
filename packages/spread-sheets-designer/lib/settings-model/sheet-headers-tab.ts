import type { SettingTab } from './types.ts';
import { sr, check, num } from './field-builders.ts';
import { HEADER_AUTO_TEXT } from './field-options.ts';

export const sheetHeadersTab: SettingTab = {
  key: 'headers',
  text: sr('headers'),
  layout: { column: 710, label: 180, editor: 72, row: 26 },
  rows: [],
  subTabs: [
    {
      key: 'columnHeaders',
      text: sr('columnHeaders'),
      rows: [
        {
          groups: [
            {
              fields: [
                num('colHeaderRowCount', sr('colHeaderRowCount'), {
                  min: 0,
                  max: 100,
                }),
                {
                  key: 'colHeaderAutoText',
                  kind: 'radio',
                  label: sr('columnHeaderAutoText'),
                  options: HEADER_AUTO_TEXT,
                  inline: true,
                  width: 250,
                },
                num('colHeaderAutoTextIndex', sr('colHeaderAutoTextIndex'), {
                  min: -1,
                  max: 100,
                }),
                num('colHeaderDefRowHeight', sr('colHeaderDefRowHeight'), {
                  min: 0,
                  max: 100,
                }),
                check('colHeaderVisible', sr('colHeaderVisible')),
              ],
            },
          ],
        },
      ],
    },
    {
      key: 'rowHeaders',
      text: sr('rowHeaders'),
      rows: [
        {
          groups: [
            {
              fields: [
                num('rowHeaderColCount', sr('rowHeaderColCount'), {
                  min: 0,
                  max: 100,
                }),
                {
                  key: 'rowHeaderAutoText',
                  kind: 'radio',
                  label: sr('rowHeaderAutoText'),
                  options: HEADER_AUTO_TEXT,
                  inline: true,
                  width: 250,
                },
                num('rowHeaderAutoTextIndex', sr('rowHeaderAutoTextIndex'), {
                  min: -1,
                  max: 100,
                }),
                num('rowHeaderDefColWidth', sr('rowHeaderDefColWidth'), {
                  min: 0,
                  max: 100,
                }),
                check('rowHeaderVisible', sr('rowHeaderVisible')),
              ],
            },
          ],
        },
      ],
    },
  ],
};
