/*
 * Page Setup draft: converts between the sheet's `printInfo()` model and the
 * flat, serialisable state used by the Page Setup dialog. Preset values, the
 * paper list and the field mapping mirror the trial (black-box observations:
 * Margins menu, Orientation/Size dropdowns, Sheet Options checkboxes and the
 * four Page Setup dialog tabs).
 */
export type { PageSetupTab, PageSetupDraft } from './page-setup/types.ts';
export {
  MARGIN_PRESETS,
  PAPER_ITEMS,
  fitPagesLabel,
  fitPagesValue,
} from './page-setup/presets.ts';
export { parseRangeAddress, printAreaText } from './page-setup/addresses.ts';
export {
  MAX_SHEET_ROW_INDEX,
  MAX_SHEET_COLUMN_INDEX,
  parseRowRange,
  parseColumnRange,
} from './page-setup/repeat-ranges.ts';
export type { RepeatRange } from './page-setup/repeat-ranges.ts';
export { pageSetupDraft } from './page-setup/read-draft.ts';
export { applyPageSetupDraft } from './page-setup/apply-draft.ts';
