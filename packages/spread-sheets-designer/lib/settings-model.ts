/*
 * Option tables and read/write adapters behind the Settings tab's
 * Spread Settings and Sheet Settings dialogs.
 *
 * Binding names are the public option names of the contract
 * (`IWorkbookOptions` / `IWorksheetOptions` of @mescius/spread-sheets 19.2.5);
 * the tab order, group titles, labels, control kinds, combo items and default
 * values were read from the running v19 trial's open dialogs.
 */

export type {
  SettingValue,
  SettingOption,
  SettingField,
  SettingLayout,
  SettingGroup,
  SettingRow,
  SettingTab,
  SettingsOwner,
} from './settings-model/types.ts';
export { spreadSettingTabs } from './settings-model/spread-tabs.ts';
export { sheetSettingTabs } from './settings-model/sheet-tabs.ts';
export { settingsTabForCommand } from './settings-model/command-tabs.ts';
export { workbookSettingsOwner } from './settings-model/workbook-owner.ts';
export { worksheetSettingsOwner } from './settings-model/worksheet-owner.ts';
export {
  settingFields,
  readSettings,
  applySettings,
} from './settings-model/settings-draft.ts';
export {
  BUILT_IN_CUSTOM_LISTS,
  userCustomLists,
  customListCaption,
  customListEntries,
  parseCustomListEntries,
} from './settings-model/custom-lists.ts';
export { namedPatternEdits } from './settings-model/named-patterns.ts';
