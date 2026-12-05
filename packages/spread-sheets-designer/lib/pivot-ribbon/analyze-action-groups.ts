import type { IButtonGroup } from '../types.ts';
import { g, dropdown } from './builders.ts';

export const analyzeActionGroups: IButtonGroup[] = [
  g('Data', 'ribbon-thumbnail-pivot-table-data', {
    children: [
      { children: ['pivotRibbonRefresh', 'pivotTableChangeDataSource'] },
    ],
  }),
  g('Actions', 'ribbon-thumbnail-pivot-table-actions', {
    children: [
      {
        children: [
          dropdown('pivotTableClearList', [
            'pivotTableClearAll',
            'pivotTableClearFilters',
          ]),
          'pivotTableMove',
        ],
      },
    ],
  }),
  g('Calculations', 'ribbon-thumbnail-pivot-table-calculations', {
    children: [
      {
        children: [
          dropdown('pivotTableFieldsItemsSets', [
            'pivotTableCalculatedField',
            'PivotTableCalculatedItem',
            'PivotTableSolveOrder',
            'pivotTableListFormulas',
          ]),
        ],
      },
    ],
  }),
  g('Show', 'ribbon-thumbnail-pivot-table-show', {
    children: [
      {
        commands: [
          'pivotTableFieldList',
          'pivotTableButtons',
          'pivotTableShowHeaders',
        ],
      },
    ],
  }),
];
