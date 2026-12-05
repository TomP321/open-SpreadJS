import { ltext } from '../localization.ts';

/** DataChart config-panel captions (`dataChart.*` language namespace; the section lookup keys stay English). */
export const dtext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
) => ltext(`dataChart.${key}`, fallback, ...args);

export const SECTIONS = [
  'Chart Style',
  'Data Labels',
  'Tool Tip',
  'Animation',
  'Appearance',
  'Title',
  'Layout',
  'Category Axis',
  'Value Axis 1 (v1)',
];
export const ELEMENT_TAG = 'sjs-data-chart-config-editor';
