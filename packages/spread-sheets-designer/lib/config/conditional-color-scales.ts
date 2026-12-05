import { commandId, dropdown, group } from './builders.ts';

export const colorScaleMenu = dropdown(
  'colorScalesList',
  [
    group('colorScalesList2', [
      'colorScaleGyr',
      'colorScaleRyg',
      'colorScaleGwr',
      'colorScaleRwg',
      'colorScaleBwr',
      'colorScaleRwb',
      'colorScaleWr',
      'colorScaleRw',
      'colorScaleGw',
      'colorScaleWg',
      'colorScaleGy',
      'colorScaleYg',
    ]),
    commandId('separator'),
    commandId('moreColorScaleRules'),
  ],
  { dropdownMaxWidth: 170 },
);
