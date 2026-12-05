import type { JsonRecord } from '../serialization.ts';

/** Trial default artwork of the toggle switch mode (probe f40ct-checkboxlist). */
export const TOGGLE_DEFAULTS: JsonRecord = {
  width: 30,
  height: 15,
  trackColorOn: '#4CAF50',
  trackColorOff: '#bfbfbf',
  sliderColorOn: '#ffffff',
  sliderColorOff: '#ffffff',
  sliderMargin: 2,
  animationDuration: 100,
  autoSize: false,
};
/** Modes the trial accepts for the check-box cell types; anything else is ignored. */
export const CHECK_BOX_MODES = ['checkbox', 'toggle', 'modern'];
