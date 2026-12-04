/** Pixels per day at zoomFactor 1; the trial measures 46.4px/day at zoom 1.449462890625. */
export const GANTT_BASE_DAY_WIDTH = 32;
/** Height of one timescale tier band (the trial header shows two 20px tiers). */
export const GANTT_TIER_HEIGHT = 20;
export const GANTT_HEADER_HEIGHT = 40;
/** Trial row height the bar/diamond offsets below are measured at (30px at sheet zoom 1). */
export const GANTT_DEFAULT_ROW_HEIGHT = 30;

/** Colours measured from the trial rendering. */
export const GANTT_COLORS = {
  headerText: '#000000',
  headerLine: '#000000',
  bodyBackground: '#FFFFFF',
  nonWorking: '#F7F7F7',
  todayLine: '#8BBF8A',
  projectLine: '#808080',
  barText: '#000000',
};

// The trial paints tier labels and bar texts in 12.8px of the sheet's Calibri (measured ink widths:
// "Mon" 24px, "Sat" 16px, "11/22" 28px, the milestone label 91px -- all match 12.8px, none matches 12px).
export const GANTT_TIER_FONT = '12.8px Calibri';
export const HEADER_FONT = GANTT_TIER_FONT;
