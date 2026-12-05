import type { IDialogTemplate, IComponentRenderType } from '../types.ts';
import {
  check,
  col,
  editor,
  number,
  row,
  select,
  text,
} from './template-helpers.ts';
import { sr } from './template-resource.ts';
import { TemplateNames } from '../names-generated.ts';
import {
  numberTab,
  alignmentTab,
} from './format-number-alignment-templates.ts';
import { fontTab, borderTab } from './format-font-border-templates.ts';
import { fillTab, protectionTab } from './format-fill-protection-templates.ts';

export const FORMAT_CELLS_TEMPLATE =
  TemplateNames.FormatDialogTemplate ?? 'formatDialogTemplate';

function tabItemsFor(): {
  key: string;
  text: string;
  children: IComponentRenderType[];
}[] {
  return [
    { key: 'number', text: sr('number'), children: [numberTab] },
    { key: 'alignment', text: sr('alignment'), children: [alignmentTab] },
    { key: 'font', text: sr('font'), children: [fontTab] },
    { key: 'border', text: sr('border'), children: [borderTab] },
    { key: 'fill', text: sr('fill'), children: [fillTab] },
    { key: 'protection', text: sr('protection'), children: [protectionTab] },
    {
      key: 'cellButton',
      text: sr('cellButton'),
      children: [
        {
          type: 'ColumnSet',
          className: 'gc-format-cell-button-tab',
          children: [
            col(
              [
                text('Button'),
                row([
                  text('Type:', 'gc-dialog-label'),
                  select(
                    'buttonType',
                    [
                      { text: sr('button'), value: 'button' },
                      { text: sr('checkBox'), value: 'checkbox' },
                      { text: sr('comboBox'), value: 'combo' },
                    ],
                    'gc-format-button-type',
                  ),
                ]),
                row([
                  text('Caption:', 'gc-dialog-label'),
                  editor('buttonCaption', 'gc-format-button-caption'),
                ]),
                row([
                  text('Value:', 'gc-dialog-label'),
                  editor('buttonValue', 'gc-format-button-value'),
                ]),
                row([
                  text('Tooltip:', 'gc-dialog-label'),
                  editor('buttonTooltip', 'gc-format-button-tooltip'),
                ]),
              ],
              '280px',
            ),
            col([
              row([
                text('Background:', 'gc-dialog-label'),
                {
                  type: 'ColorPicker',
                  bindingPath: 'buttonBackColor',
                  className: 'gc-format-button-color',
                },
              ]),
              row([
                check('buttonEnabled', 'Enabled'),
                check('buttonVisible', 'Visible'),
              ]),
              {
                type: 'Container',
                className: 'gc-format-button-preview',
                text: sr('buttonCaption'),
              },
            ]),
          ],
        },
      ],
    },
    {
      key: 'padding',
      text: sr('padding'),
      children: [
        {
          type: 'ColumnSet',
          className: 'gc-format-padding-tab',
          children: [
            col(
              [
                text('Cell padding'),
                row([
                  text('Left:', 'gc-dialog-label'),
                  number('paddingLeft', 'gc-format-padding-input'),
                ]),
                row([
                  text('Top:', 'gc-dialog-label'),
                  number('paddingTop', 'gc-format-padding-input'),
                ]),
              ],
              '220px',
            ),
            col([
              row([
                text('Right:', 'gc-dialog-label'),
                number('paddingRight', 'gc-format-padding-input'),
              ]),
              row([
                text('Bottom:', 'gc-dialog-label'),
                number('paddingBottom', 'gc-format-padding-input'),
              ]),
            ]),
          ],
        },
      ],
    },
    {
      key: 'decoration',
      text: sr('decoration'),
      children: [
        {
          type: 'Container',
          className: 'gc-format-decoration-tab',
          children: [
            text('Text decoration'),
            row([
              text('Decoration:', 'gc-dialog-label'),
              select(
                'textDecoration',
                [
                  { text: sr('none'), value: 'none' },
                  { text: sr('underline'), value: 'underline' },
                  { text: sr('doubleUnderline'), value: 'double underline' },
                  { text: sr('lineThrough'), value: 'line-through' },
                  { text: sr('overline'), value: 'overline' },
                ],
                'gc-format-decoration-select',
              ),
            ]),
            row([
              text('Line color:', 'gc-dialog-label'),
              {
                type: 'ColorPicker',
                bindingPath: 'decorationColor',
                className: 'gc-format-decoration-color',
              },
            ]),
            row([
              text('Line style:', 'gc-dialog-label'),
              select(
                'decorationStyle',
                [
                  { text: sr('solid'), value: 'solid' },
                  { text: sr('dashed'), value: 'dashed' },
                  { text: sr('dotted'), value: 'dotted' },
                  { text: sr('double'), value: 'double' },
                ],
                'gc-format-decoration-style',
              ),
            ]),
          ],
        },
      ],
    },
    {
      key: 'mask',
      text: sr('mask'),
      children: [
        {
          type: 'Container',
          className: 'gc-format-mask-tab',
          children: [
            text('Input mask'),
            row([
              text('Mask type:', 'gc-dialog-label'),
              select(
                'maskType',
                [
                  { text: sr('none'), value: 'none' },
                  { text: sr('dateTime'), value: 'dateTime' },
                  { text: sr('number'), value: 'number' },
                  { text: sr('custom'), value: 'custom' },
                ],
                'gc-format-mask-type',
              ),
            ]),
            row([
              text('Mask:', 'gc-dialog-label'),
              editor('maskPattern', 'gc-format-mask-pattern'),
            ]),
            row([
              text('Placeholder:', 'gc-dialog-label'),
              editor('maskPlaceholder', 'gc-format-mask-placeholder'),
            ]),
            text('Example: 0000-00-00 or (999) 999-9999'),
          ],
        },
      ],
    },
  ];
}

export const formatTemplate: IDialogTemplate = {
  templateName: FORMAT_CELLS_TEMPLATE,
  title: '${res.formatDialog.title}',
  modal: true,
  content: [
    { type: 'TabControl', className: 'gc-format-tabs', items: tabItemsFor() },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
