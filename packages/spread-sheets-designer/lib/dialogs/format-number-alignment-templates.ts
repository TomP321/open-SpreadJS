import type { IComponentRenderType } from '../types.ts';
import { check, col, number, row, select, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const numberTab: IComponentRenderType = {
  type: 'ColumnSet',
  className: 'gc-format-number-tab',
  children: [
    col(
      [
        text('Category:', 'gc-dialog-label gc-format-category-label'),
        {
          type: 'List',
          bindingPath: 'category',
          className: 'gc-format-category-list',
          items: [
            ['General', 'general'],
            ['Number', 'number'],
            ['Currency', 'currency'],
            ['Accounting', 'accounting'],
            ['Date', 'date'],
            ['Time', 'time'],
            ['Percentage', 'percentage'],
            ['Fraction', 'fraction'],
            ['Scientific', 'scientific'],
            ['Text', 'text'],
            ['Special', 'special'],
            ['Custom', 'custom'],
          ].map(([name, key]) => ({
            text: `\${res.formatDialog.${key}}`,
            value: name,
          })),
        },
      ],
      '154px',
    ),
    col(
      [
        {
          type: 'GroupBox',
          text: sr('sample'),
          className: 'gc-format-sample-group',
          children: [
            {
              type: 'Container',
              className: 'gc-format-sample-value',
              text: sr('sample2'),
            },
          ],
        },
        {
          type: 'TextBlock',
          className: 'gc-format-description',
          text: sr('generalFormatCellsHaveNoSpecificNumberFormat'),
        },
        { type: 'NumberOptions', className: 'gc-format-number-options' },
      ],
      '465px',
    ),
  ],
};

export const alignmentTab: IComponentRenderType = {
  type: 'ColumnSet',
  className: 'gc-format-alignment-tab',
  children: [
    col(
      [
        text('Text alignment'),
        row([
          text('Horizontal:', 'gc-dialog-label'),
          select(
            'hAlign',
            [
              { text: sr('general'), value: 3 },
              { text: sr('left'), value: 0 },
              { text: sr('center'), value: 1 },
              { text: sr('right'), value: 2 },
              { text: sr('centerAcrossSelection'), value: 4 },
              { text: sr('justify'), value: 6 },
              { text: sr('distributed'), value: 5 },
            ],
            'gc-format-align-select',
          ),
        ]),
        row([
          text('Vertical:', 'gc-dialog-label'),
          select(
            'vAlign',
            [
              { text: sr('top'), value: 0 },
              { text: sr('center'), value: 1 },
              { text: sr('bottom'), value: 2 },
              { text: sr('justify'), value: 3 },
              { text: sr('distributed'), value: 4 },
            ],
            'gc-format-align-select',
          ),
        ]),
        row([
          text('Indent:', 'gc-dialog-label'),
          number('indent', 'gc-format-indent-input'),
        ]),
        text('Orientation'),
        row([
          text('Degrees:', 'gc-dialog-label'),
          number('orientation', 'gc-format-orientation-input'),
        ]),
        text('Text control'),
        check('wrapText', 'Wrap text'),
        check('shrinkToFit', 'Shrink to fit'),
        check('mergeCells', 'Merge cells'),
      ],
      '265px',
    ),
    col([
      text('Text direction:'),
      select(
        'textDirection',
        [
          { text: sr('context'), value: 'context' },
          { text: sr('leftToRight'), value: 'ltr' },
          { text: sr('rightToLeft'), value: 'rtl' },
        ],
        'gc-format-direction-select',
      ),
      {
        type: 'Container',
        className: 'gc-format-orientation-preview',
        text: sr('text'),
      },
    ]),
  ],
};
