import type { SettingTab } from './types.ts';
import { sr, check, pick } from './field-builders.ts';
import { SCROLLBAR } from './field-options.ts';

export const spreadScrollbarsTab: SettingTab = {
  key: 'scrollBars',
  text: sr('scrollBars'),
  layout: { column: 350, label: 130, editor: 100 },
  rows: [
    {
      groups: [
        {
          title: sr('visibility'),
          fields: [
            pick(
              'showVerticalScrollbar',
              sr('showVerticalScrollbar'),
              SCROLLBAR,
            ),
            check('scrollbarShowMax', sr('scrollbarShowMax')),
            check('useMobileScrollbar', sr('useMobileScrollbar')),
          ],
        },
      ],
      right: [
        {
          fields: [
            pick(
              'showHorizontalScrollbar',
              sr('showHorizontalScrollbar'),
              SCROLLBAR,
            ),
            check('scrollbarMaxAlign', sr('scrollbarMaxAlign')),
            check('scrollIgnoreHidden', sr('scrollIgnoreHidden')),
          ],
        },
      ],
    },
  ],
};
