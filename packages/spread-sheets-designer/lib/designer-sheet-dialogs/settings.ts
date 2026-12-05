import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet } from '../commands/actions.ts';
import {
  applySettings,
  namedPatternEdits,
  readSettings,
  settingsTabForCommand,
  sheetSettingTabs,
  spreadSettingTabs,
  userCustomLists,
  workbookSettingsOwner,
  worksheetSettingsOwner,
  type SettingValue,
} from '../settings-model.ts';

/**
 * Opens the Spread Settings dialog. Every ribbon button of the group opens the
 * same window, each on its own tab (observed in the trial), and like the trial
 * nothing reaches the workbook until OK.
 */
export function showSettings(d: Designer, command: string): void {
  const workbook = d.getWorkbook();
  const inputMask = d.gc.Spread.Sheets.InputMask;
  const patterns: { name: string; pattern: string }[] = (
    inputMask?.getNamedPatterns?.() ?? []
  ).map((entry) => ({
    name: String(entry.name),
    pattern: String(entry.pattern ?? ''),
  }));
  d._settingsBefore = readSettings(
    workbookSettingsOwner(workbook),
    spreadSettingTabs,
  );
  d.showDialog(
    TemplateNames.SpreadSettingDialogTemplate ?? 'spreadSettingDialogTemplate',
    {
      kind: 'spread',
      command,
      tabOption: settingsTabForCommand[command] ?? 'general',
      values: { ...d._settingsBefore },
      customLists: userCustomLists(workbook).map((items) => [...items]),
      patterns,
    },
    (data) => {
      // The settings templates bind their option values as a typed record inside DialogData.
      applySettings(
        workbookSettingsOwner(workbook),
        d._settingsBefore ?? {},
        (data.values ?? {}) as Record<string, SettingValue>,
      );
      d._settingsBefore = null;
      // Custom lists and named patterns are workbook-wide settings too, so the
      // trial's OK button commits them together with the options.
      // The list editor binds arrays of strings and the pattern editor returns name/pattern records.
      if (Array.isArray(data.customLists))
        workbook.options.customList = (data.customLists as string[][]).map(
          (items) => [...items],
        );
      for (const edit of namedPatternEdits(
        patterns,
        (data.patterns ?? patterns) as { name: string; pattern: string }[],
      )) {
        inputMask?.namedPattern?.(edit.name, edit.pattern);
      }
      d.invalidate();
    },
  );
}
/** Opens the Sheet Settings dialog for the active sheet. */
export function showSheetSettings(d: Designer, command: string): void {
  const sheet = activeSheet(d);
  d._settingsBefore = readSettings(
    worksheetSettingsOwner(sheet),
    sheetSettingTabs,
  );
  d.showDialog(
    TemplateNames.SheetSettingDialogTemplate ?? 'sheetSettingDialogTemplate',
    {
      kind: 'sheet',
      command,
      tabOption: settingsTabForCommand[command] ?? 'general',
      values: { ...d._settingsBefore },
    },
    (data) => {
      // The settings templates bind their option values as a typed record inside DialogData.
      applySettings(
        worksheetSettingsOwner(sheet),
        d._settingsBefore ?? {},
        (data.values ?? {}) as Record<string, SettingValue>,
      );
      d._settingsBefore = null;
      d.invalidate();
    },
  );
}
/** `Manage Icons` on the General tab: the workbook's built-in file icons. */
export function showBuiltInFileIcons(d: Designer): void {
  const workbook = d.getWorkbook();
  const icons = { ...(workbook.options?.builtInFileIcons ?? {}) };
  d.showDialog(
    TemplateNames.BuiltInFileIconsDialogTemplate ??
      'BuiltInFileIconsDialogTemplate',
    { icons },
    (data) => {
      // The icons editor submits the same string-valued dictionary in DialogData.
      workbook.options.builtInFileIcons = {
        ...((data.icons ?? {}) as Record<string, string>),
      };
      d.invalidate();
    },
  );
}
/** `Manage Style`: the sheet-tab state styles of the workbook. */
export function showTabStyleSettings(d: Designer): void {
  const workbook = d.getWorkbook();
  const styles = { ...(workbook.options?.defaultSheetTabStyles ?? {}) };
  d.showDialog(
    TemplateNames.TabStyleSettingDialogTemplate ??
      'TabStyleSettingDialogTemplate',
    { styles },
    (data) => {
      // The tab style editor submits a dictionary of style slots in DialogData.
      workbook.options.defaultSheetTabStyles = {
        ...((data.styles ?? {}) as Record<string, unknown>),
      };
      d.invalidate();
    },
  );
}
