import type { Scenario } from './index.js';
export const empty: Scenario = {
  name: 'empty',
  title: 'Empty workbook',
  sheetCount: 1,
  run() {},
};
