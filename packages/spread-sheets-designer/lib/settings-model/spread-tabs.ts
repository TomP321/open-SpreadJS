import type { SettingTab } from './types.ts';
import { spreadGeneralTab } from './spread-general-tab.ts';
import { spreadScrollbarsTab } from './spread-scrollbars-tab.ts';
import { spreadCalculationTab } from './spread-calculation-tab.ts';
import { spreadTabStripTab } from './spread-tab-strip-tab.ts';
import { spreadClipboardTab } from './spread-clipboard-tab.ts';
import { sr } from './field-builders.ts';

/** Spread Settings tabs, in the trial's order. */
export const spreadSettingTabs: SettingTab[] = [
  spreadGeneralTab,
  spreadScrollbarsTab,
  spreadCalculationTab,
  spreadTabStripTab,
  spreadClipboardTab,
  { key: 'customList', text: sr('customLists'), rows: [] },
  { key: 'namedPattern', text: sr('namedPatterns'), rows: [] },
];
