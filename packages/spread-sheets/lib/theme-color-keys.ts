import type { ColorSchemeKey } from './theme-types.ts';

export const COLOR_KEYS: ColorSchemeKey[] = [
  'background1',
  'background2',
  'text1',
  'text2',
  'accent1',
  'accent2',
  'accent3',
  'accent4',
  'accent5',
  'accent6',
  'hyperlink',
  'followedHyperlink',
];

/** Display name of every theme colour, as `getColor` and the pickers use it. */
export const THEME_COLOR_NAMES: Record<ColorSchemeKey, string> = {
  background1: 'Background 1',
  background2: 'Background 2',
  text1: 'Text 1',
  text2: 'Text 2',
  accent1: 'Accent 1',
  accent2: 'Accent 2',
  accent3: 'Accent 3',
  accent4: 'Accent 4',
  accent5: 'Accent 5',
  accent6: 'Accent 6',
  hyperlink: 'Hyperlink',
  followedHyperlink: 'Followed Hyperlink',
};
