import { ltext } from '../localization.ts';

/** TableSheet panel captions (`tablePanel.*` language namespace). */
export const ttext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
) => ltext(`tablePanel.${key}`, fallback, ...args);

/** Field-list row height of the embedded mini-workbook (measured from the reference panel). */
export const MINI_ROW_HEIGHT = 20;
/** Width of the checkbox column in the mini-workbook (measured from the reference panel). */
export const MINI_CHECK_WIDTH = 28;
/** Fallback mini-workbook size when the panel is not laid out (hidden host, jsdom, tests). */
export const MINI_DEFAULT_SIZE: [number, number] = [280, 170];
