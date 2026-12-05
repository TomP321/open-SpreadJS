import type { Spec } from './spec.ts';
import { r } from './resources.ts';

export const createFontsSpecs = (
  fontFamilies: string[],
  fontSizes: number[],
): Record<string, Spec> => ({
  fontFamily: {
    title: r('fontFamily'),
    type: 'comboBox',
    comboWidth: 100,
    dropdownList: fontFamilies.map((f) => ({ text: f, value: f })),
  },
  fontSize: {
    title: r('fontSize'),
    type: 'editableSelect',
    dropdownList: fontSizes.map((s) => ({ text: String(s), value: s })),
  },
  increaseFontsize: {
    title: r('increaseFontSize'),
    iconClass: 'ribbon-button-increaseFontSize',
  },
  decreaseFontsize: {
    title: r('decreaseFontSize'),
    iconClass: 'ribbon-button-decreaseFontSize',
  },
  fontWeight: {
    title: r('bold'),
    type: 'checkbox',
    iconClass: 'ribbon-button-bold',
  },
  fontItalic: {
    title: r('italic'),
    type: 'checkbox',
    iconClass: 'ribbon-button-italic',
  },
  fontUnderline: {
    title: r('underline'),
    type: 'checkbox',
    iconClass: 'ribbon-button-underline',
  },
  fontDoubleUnderline: {
    title: r('doubleUnderline'),
    type: 'checkbox',
    iconClass: 'ribbon-button-double-underline',
  },
});
