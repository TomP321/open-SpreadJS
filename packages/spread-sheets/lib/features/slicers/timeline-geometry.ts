import { TimelineLevel } from './timeline-calendar.ts';

export const HEADER_HEIGHT = 24;

export const SELECTION_ROW_Y = 34;

export const SELECTION_ROW_HEIGHT = 16;

export const PERIOD1_ROW_Y = 52;

export const PERIOD1_ROW_HEIGHT = 14;

export const LABEL_ROW_Y = 66;

export const LABEL_ROW_HEIGHT = 14;

export const BAND_TOP = 84;

export const BAND_HEIGHT = 18;

export const SCROLL_TOP = 106;

export const SCROLL_HEIGHT = 17;

export const SIDE_MARGIN = 8;

export const SCROLL_BUTTON = 15;

export const ICON_SIZE = 16;

/** Block pitch per level, measured from the trial (months: ~52.5px). */
export const BLOCK_WIDTH: Record<number, number> = {
  [TimelineLevel.years]: 172,
  [TimelineLevel.quarters]: 84,
  [TimelineLevel.months]: 52.5,
  [TimelineLevel.days]: 22,
};
