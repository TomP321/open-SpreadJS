import type { SettingOption } from './types.ts';
import { sr } from './field-builders.ts';

/** Scrollbar visibility takes `true | false | 'auto'` in the contract. */
export const SCROLLBAR: SettingOption[] = [
  { text: sr('show'), value: true },
  { text: sr('hide'), value: false },
  { text: sr('auto'), value: 'auto' },
];
/** `GC.Spread.Sheets.AllowDragHeaderToMove`. */
export const DRAG_HEADER: SettingOption[] = [
  { text: sr('none'), value: 0 },
  { text: sr('column'), value: 1 },
  { text: sr('row'), value: 2 },
  { text: sr('both'), value: 3 },
];
/** `GC.Spread.Sheets.ResizeMode`. */
export const RESIZE_MODE: SettingOption[] = [
  { text: sr('normal'), value: 0 },
  { text: sr('split'), value: 1 },
];
/** `GC.Spread.Sheets.ReferenceStyle`. */
export const REFERENCE_STYLE: SettingOption[] = [
  { text: sr('a1'), value: 0 },
  { text: sr('r1C1'), value: 1 },
];
/** `GC.Spread.Sheets.TabStripPosition`, in the trial's combo order. */
export const TAB_STRIP_POSITION: SettingOption[] = [
  { text: sr('bottom'), value: 0 },
  { text: sr('top'), value: 1 },
  { text: sr('left'), value: 2 },
  { text: sr('right'), value: 3 },
];
/** `GC.Spread.Sheets.AllSheetsListVisibility`. */
export const ALL_SHEETS_LIST: SettingOption[] = [
  { text: sr('auto'), value: 2 },
  { text: sr('show'), value: 1 },
  { text: sr('hide'), value: 0 },
];
/** `GC.Spread.Sheets.CopyPasteHeaderOptions`, in the order the dialog lays them out. */
export const COPY_PASTE_HEADERS: SettingOption[] = [
  { text: sr('noHeaders'), value: 0 },
  { text: sr('rowHeaders'), value: 1 },
  { text: sr('allHeaders'), value: 3 },
  { text: sr('columnHeaders'), value: 2 },
];
/** `GC.Spread.Sheets.HeaderAutoText`. */
export const HEADER_AUTO_TEXT: SettingOption[] = [
  { text: sr('blank'), value: 0 },
  { text: sr('numbers'), value: 1 },
  { text: sr('letters'), value: 2 },
];
/** `GC.Spread.Sheets.SelectionPolicy`. */
export const SELECTION_POLICY: SettingOption[] = [
  { text: sr('singleSelect'), value: 0 },
  { text: sr('rangeSelect'), value: 1 },
  { text: sr('multiRangeSelect'), value: 2 },
];
