import type { SettingTab } from './types.ts';
import { sheetGeneralTab } from './sheet-general-tab.ts';
import { sheetGridlinesTab } from './sheet-gridlines-tab.ts';
import { sheetHeadersTab } from './sheet-headers-tab.ts';
import { sheetTabTab } from './sheet-tab-tab.ts';

/** Sheet Settings tabs, in the trial's order. */
export const sheetSettingTabs: SettingTab[] = [
  sheetGeneralTab,
  sheetGridlinesTab,
  sheetHeadersTab,
  sheetTabTab,
];
