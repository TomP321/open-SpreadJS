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

/** One row of the Header Cells property grid (label + editor). */
const headerRow = (
  label: string,
  editor: IComponentRenderType,
): IComponentRenderType =>
  row(
    [text(label, 'gc-dialog-label gc-header-label'), col([editor])],
    'gc-header-row',
  );
const headerBorderItems = [
  { text: sr('none'), value: 'none' },
  { text: sr('thin'), value: 'thin' },
  { text: sr('medium'), value: 'medium' },
  { text: sr('thick'), value: 'thick' },
  { text: sr('dotted'), value: 'dotted' },
  { text: sr('dashed'), value: 'dashed' },
];
/** The trial's Header Cells dialog: a Row Header / Column Header tab pair over the header cell's style grid. */
const headerFields = (prefix: string): IComponentRenderType[] => [
  headerRow('Value', editor(`${prefix}value`, 'gc-header-value')),
  headerRow('BackColor', {
    type: 'ColorPicker',
    bindingPath: `${prefix}backColor`,
    className: 'gc-header-color',
  }),
  headerRow('ForeColor', {
    type: 'ColorPicker',
    bindingPath: `${prefix}foreColor`,
    className: 'gc-header-color',
  }),
  headerRow('Font', editor(`${prefix}font`, 'gc-header-font')),
  headerRow('Formatter', editor(`${prefix}formatter`, 'gc-header-formatter')),
  headerRow(
    'HAlign',
    select(
      `${prefix}hAlign`,
      [
        { text: sr('general'), value: 'general' },
        { text: sr('left'), value: 'left' },
        { text: sr('center'), value: 'center' },
        { text: sr('right'), value: 'right' },
      ],
      'gc-header-halign',
    ),
  ),
  headerRow(
    'VAlign',
    select(
      `${prefix}vAlign`,
      [
        { text: sr('top2'), value: 'top' },
        { text: sr('center'), value: 'center' },
        { text: sr('bottom'), value: 'bottom' },
      ],
      'gc-header-valign',
    ),
  ),
  headerRow('TextIndent', number(`${prefix}textIndent`, 'gc-header-indent')),
  headerRow(
    'BorderLeft',
    select(`${prefix}borderLeft`, headerBorderItems, 'gc-header-border'),
  ),
  headerRow(
    'BorderRight',
    select(`${prefix}borderRight`, headerBorderItems, 'gc-header-border'),
  ),
  headerRow(
    'BorderTop',
    select(`${prefix}borderTop`, headerBorderItems, 'gc-header-border'),
  ),
  headerRow(
    'BorderBottom',
    select(`${prefix}borderBottom`, headerBorderItems, 'gc-header-border'),
  ),
  headerRow(
    'DiagonalUp',
    select(`${prefix}diagonalUp`, headerBorderItems, 'gc-header-border'),
  ),
  headerRow(
    'DiagonalDown',
    select(`${prefix}diagonalDown`, headerBorderItems, 'gc-header-border'),
  ),
  headerRow(
    'BorderRadius',
    editor(`${prefix}borderRadius`, 'gc-header-radius'),
  ),
  headerRow('Locked', check(`${prefix}locked`, 'Locked')),
  headerRow('WordWrap', check(`${prefix}wordWrap`, 'WordWrap')),
  headerRow('ShrinkToFit', check(`${prefix}shrinkToFit`, 'ShrinkToFit')),
  headerRow('Vertical Text', check(`${prefix}verticalText`, 'Vertical Text')),
];
export const headerCellsTemplate: IDialogTemplate = {
  templateName: 'headerCellsDialogTemplate',
  title: sr('headerCells'),
  modal: true,
  content: [
    row(
      [
        text(sr('index2'), 'gc-dialog-label gc-header-index-label'),
        number('index', 'gc-header-index'),
      ],
      'gc-header-row',
    ),
    {
      type: 'TabControl',
      className: 'gc-header-tabs',
      items: [
        {
          key: 'rowHeader',
          text: sr('rowHeader'),
          children: headerFields('row'),
        },
        {
          key: 'columnHeader',
          text: sr('columnHeader'),
          children: headerFields('col'),
        },
      ],
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const outlineColumnTemplate: IDialogTemplate = {
  templateName: 'outlineColumnDialogTemplate',
  title: sr('outlineColumn'),
  modal: true,
  content: [
    check('showIndicator', sr('showIndicator')),
    check('showImage', sr('showImage')),
    check('customImage', sr('customIndicatorImage')),
    check('showCheckBox', sr('showCheckBox')),
    row([
      text(sr('maxLevel'), 'gc-dialog-label'),
      number('maxLevel', 'gc-outline-maxlevel'),
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
