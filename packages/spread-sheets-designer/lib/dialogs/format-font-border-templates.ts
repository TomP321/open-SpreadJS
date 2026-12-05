import type { IComponentRenderType } from '../types.ts';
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

export const fontTab: IComponentRenderType = {
  type: 'ColumnSet',
  className: 'gc-format-font-tab',
  children: [
    col(
      [
        row([
          text('Font:', 'gc-dialog-label'),
          editor('fontFamily', 'gc-format-font-family'),
        ]),
        row([
          text('Font style:', 'gc-dialog-label'),
          select(
            'fontStyle',
            [
              { text: sr('regular'), value: 'Regular' },
              { text: sr('italic'), value: 'Italic' },
              { text: sr('bold'), value: 'Bold' },
              { text: sr('boldItalic'), value: 'Bold Italic' },
            ],
            'gc-format-font-style',
          ),
        ]),
        row([
          text('Size:', 'gc-dialog-label'),
          number('fontSize', 'gc-format-font-size'),
        ]),
        row([
          text('Underline:', 'gc-dialog-label'),
          select(
            'underline',
            [
              { text: sr('none'), value: 'None' },
              { text: sr('single'), value: 'Single' },
              { text: sr('double'), value: 'Double' },
            ],
            'gc-format-font-underline',
          ),
        ]),
        row([
          text('Color:', 'gc-dialog-label'),
          {
            type: 'ColorPicker',
            bindingPath: 'color',
            className: 'gc-format-font-color',
          },
        ]),
        text('Effects'),
        row([
          check('strikethrough', 'Strikethrough'),
          check('superscript', 'Superscript'),
          check('subscript', 'Subscript'),
        ]),
      ],
      '250px',
    ),
    col([
      {
        type: 'Container',
        className: 'gc-format-font-preview',
        text: sr('aaBbCcYyZz'),
        bindingPath: 'fontPreview',
      },
      text('Preview', 'gc-dialog-label'),
    ]),
  ],
};

export const borderTab: IComponentRenderType = {
  type: 'ColumnSet',
  className: 'gc-format-border-tab',
  children: [
    col([
      text('Line'),
      row([
        text('Style:', 'gc-dialog-label'),
        {
          type: 'LineStylePicker',
          bindingPath: 'borderStyle',
          className: 'gc-format-line-style',
        },
      ]),
      row([
        text('Color:', 'gc-dialog-label'),
        {
          type: 'ColorPicker',
          bindingPath: 'borderColor',
          className: 'gc-format-border-color',
        },
      ]),
      text('Presets'),
      row([
        {
          type: 'Button',
          text: sr('none'),
          className: 'gc-format-border-preset',
          command: 'none',
        },
        {
          type: 'Button',
          text: sr('outline'),
          className: 'gc-format-border-preset',
          command: 'outline',
        },
        {
          type: 'Button',
          text: sr('inside'),
          className: 'gc-format-border-preset',
          command: 'inside',
        },
      ]),
      {
        type: 'BorderPreview',
        bindingPath: 'borderPreset',
        className: 'gc-format-border-preview',
      },
    ]),
  ],
};
