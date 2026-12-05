import type { IButtonGroup } from '../types.ts';
import { g, dir, dropdown } from './builders.ts';

export const analyzeFieldGroups: IButtonGroup[] = [
  g('PivotTable', 'ribbon-thumbnail-pivot-table', {
    children: [
      dir(
        'vertical',
        [
          dir(
            'vertical',
            [
              { commands: ['pivotTableNameLabel'] },
              { commands: ['pivotTableName'] },
            ],
            'rb-nested',
          ),
          dir('horizontal', [
            { commands: ['pivotTableOptions'] },
            dropdown('pivotTableOptionsList', [
              'pivotTableOptionsSub',
              'pivotTableShowReportFilterPages',
            ]),
          ]),
        ],
        'no-padding-top',
      ),
    ],
  }),
  g('Active Field', 'ribbon-thumbnail-pivot-table-active-field', {
    children: [
      dir(
        'vertical',
        [
          dir(
            'vertical',
            [
              { commands: ['pivotTableActiveFieldLabel'] },
              { commands: ['pivotTableActiveField'] },
            ],
            'rb-nested',
          ),
          { commands: ['pivotTableFieldSetting'] },
        ],
        'no-padding-top',
      ),
      dir(
        'vertical',
        [
          { commands: ['pivotTableExpandField'] },
          { commands: ['pivotTableCollapseField'] },
        ],
        'no-padding-top',
      ),
    ],
  }),
  g('Filter', 'ribbon-thumbnail-pivot-table-group', {
    children: [{ children: [{ commands: ['pivotFilterConnections'] }] }],
  }),
  g('Group', 'ribbon-thumbnail-pivot-table-group', {
    children: [
      {
        direction: 'vertical',
        children: [
          { commands: ['pivotTableGroupSelection'] },
          { commands: ['pivotTableUnGroup'] },
          { commands: ['pivotTableGroupField'] },
        ],
      },
    ],
  }),
];
