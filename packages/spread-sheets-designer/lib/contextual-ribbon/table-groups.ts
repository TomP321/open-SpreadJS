import type { IButtonGroup } from '../types.ts';
import { c, dir, dropdown, g, sep } from './builders.ts';

/**
 * Properties: the trial stacks a caption above the table-name field (`tableName`
 * is a `text` control there). Our ribbon renders captions as their own label
 * command plus an editable combo, exactly like the PivotTable Name pair (TASK 47).
 */
export const tableDesignGroups: IButtonGroup[] = [
  g(
    'Properties',
    'ribbon-thumbnail-properties',
    {
      children: [
        dir(
          'vertical',
          [
            dir(
              'vertical',
              [{ commands: ['tableNameLabel'] }, { commands: ['tableName'] }],
              'rb-nested',
            ),
            { commands: ['resizeTable'] },
          ],
          'no-padding-top',
        ),
      ],
    },
    { class: 'rb-table-properties' },
  ),
  g(
    'Tools',
    'ribbon-thumbnail-tools',
    {
      children: [
        dir(
          'vertical',
          [
            { commands: ['convertToRange'] },
            { commands: ['tableAllowAutoExpand'] },
          ],
          'no-padding-top',
        ),
      ],
    },
    { class: 'rb-table-tools' },
  ),
  g(
    'Table Style Options',
    'ribbon-thumbnail-tablestyleoptions',
    {
      children: [
        dir(
          'vertical',
          [
            { commands: ['tableStyleHeaderRow'] },
            { commands: ['tableStyleTotalRow'] },
            { commands: ['tableStyleBandedRows'] },
          ],
          'no-padding-top',
        ),
        dir(
          'vertical',
          [
            { commands: ['tableStyleFirstColumn'] },
            { commands: ['tableStyleLastColumn'] },
            { commands: ['tableStyleBandedColumns'] },
          ],
          'no-padding-top',
        ),
        dir(
          'vertical',
          [
            { commands: ['tableStyleResizeHandler'] },
            { commands: ['tableStyleFilterButton'] },
            { commands: ['tableStyleTotalRowList'] },
          ],
          'no-padding-top',
        ),
      ],
    },
    { class: 'rb-table-style-options' },
  ),
  g(
    'Table Styles',
    'ribbon-thumbnail-tablestyles',
    {
      children: [
        dropdown(
          'formatTable2',
          [
            c('formatTableListContent'),
            sep(),
            c('newTableStyle'),
            c('clearTableStyle'),
          ],
          { dropdownMaxWidth: 510 },
        ),
      ],
    },
    { class: 'rb-table-styles' },
  ),
  g(
    'Table Binding',
    'ribbon-thumbnail-table-binding',
    {
      children: [
        dir(
          'vertical',
          [
            dir(
              'horizontal',
              [
                { commands: ['tableBindingSourceLabel'] },
                { commands: ['tableBindingSource'] },
              ],
              'rb-nested',
            ),
            { commands: ['ConvertToDataTable'] },
            { commands: ['ConvertFromDataTable'] },
          ],
          'no-padding-top',
        ),
      ],
    },
    { class: 'rb-table-binding' },
  ),
];
