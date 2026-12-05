import type { Spec } from './spec.ts';
import { rc, rcT } from './resources.ts';

/* Page Layout scale-to-fit combo entries: translated display, English payload values. */
const FIT_PAGE_OPTIONS = [
  { key: 'automatic', value: 'Automatic' },
  { key: 'page1', value: '1 page' },
  ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({
    key: `pages${n}`,
    value: `${n} pages`,
  })),
];

export const createPageScalingSpecs = (): Record<string, Spec> => ({
  scaleToFitWidthText: {
    text: rc('scaleToFitWidthTextText'),
    title: rc('scaleToFitWidthText'),
    type: 'label',
    iconClass: 'ribbon-button-scale-to-fit-page-width-text',
  },
  scaleToFitHeightText: {
    text: rc('scaleToFitHeightTextText'),
    title: rc('scaleToFitHeightText'),
    type: 'label',
    iconClass: 'ribbon-button-scale-to-fit-page-height-text',
  },
  scaleToFitScaleText: {
    text: rc('scaleToFitScaleTextText'),
    title: rc('scaleToFitScaleText'),
    type: 'label',
    iconClass: 'ribbon-button-scale-to-fit-scale-text',
  },
  fitPageWidth: {
    title: rc('fitPageWidth'),
    type: 'comboBox',
    comboWidth: 80,
    dropdownList: FIT_PAGE_OPTIONS.map((text) => ({
      text: rcT(text.key),
      value: text.value,
    })),
  },
  fitPageTall: {
    title: rc('fitPageTall'),
    type: 'comboBox',
    comboWidth: 80,
    dropdownList: FIT_PAGE_OPTIONS.map((text) => ({
      text: rcT(text.key),
      value: text.value,
    })),
  },
  fitPageScale: { title: rc('fitPageScale'), type: 'spinner' },
});
