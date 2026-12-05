import type { SettingTab } from './types.ts';
import { sr, check } from './field-builders.ts';
import { COPY_PASTE_HEADERS } from './field-options.ts';

export const spreadClipboardTab: SettingTab = {
  key: 'clipboard',
  text: sr('clipboard'),
  layout: { column: 350 },
  rows: [
    {
      groups: [
        {
          title: sr('settings'),
          fields: [
            check('allowCopyPasteExcelStyle', sr('allowCopyPasteExcelStyle')),
            check('pasteSkipInvisibleRange', sr('pasteSkipInvisibleRange')),
          ],
        },
      ],
      right: [
        {
          fields: [check('allowExtendPasteRange', sr('allowExtendPasteRange'))],
        },
      ],
    },
    {
      groups: [
        {
          fields: [
            {
              key: 'copyPasteHeaderOptions',
              kind: 'radio',
              label: sr('headerOptions'),
              options: COPY_PASTE_HEADERS,
              columns: 2,
            },
          ],
        },
      ],
    },
  ],
};
