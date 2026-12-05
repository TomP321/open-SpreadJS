import type { IComponentRenderType } from '../types.ts';
import { check, select, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const fillTab: IComponentRenderType = {
  type: 'Container',
  className: 'gc-format-fill-tab',
  children: [
    text('Background Color:'),
    {
      type: 'ColorPicker',
      bindingPath: 'backColor',
      className: 'gc-format-fill-color',
    },
    text('Pattern Color:'),
    {
      type: 'ColorPicker',
      bindingPath: 'patternColor',
      className: 'gc-format-pattern-color',
    },
    text('Pattern Style:'),
    select(
      'patternStyle',
      [
        { text: sr('solid'), value: 'solid' },
        { text: sr('darkGray'), value: 'darkGray' },
        { text: sr('mediumGray'), value: 'mediumGray' },
        { text: sr('lightGray'), value: 'lightGray' },
        { text: sr('n125Gray'), value: 'gray125' },
        { text: sr('n625Gray'), value: 'gray0625' },
      ],
      'gc-format-pattern-select',
    ),
    {
      type: 'Container',
      className: 'gc-format-fill-preview',
      bindingPath: 'backColor',
      text: sr('sample'),
    },
  ],
};

export const protectionTab: IComponentRenderType = {
  type: 'Container',
  className: 'gc-format-protection-tab',
  children: [
    text('Protection'),
    check('locked', 'Locked'),
    check('hidden', 'Hidden'),
    {
      type: 'TextBlock',
      className: 'gc-format-protection-note',
      text: sr(
        'lockingCellsOrHidingFormulasHasNoEffectUntilYouProtectTheWorksheetReviewTabProtectGroupProtectSheetButton',
      ),
    },
  ],
};
