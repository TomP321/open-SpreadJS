import type { SettingTab, SettingField, SettingRow, SettingsOwner, SettingValue } from './types.ts';

/** Every field of a tab list, sub-tabs included. */
export function settingFields(tabs: SettingTab[]): SettingField[] {
  const fields: SettingField[] = [];
  for (const tab of tabs) {
    const walk = (rows: SettingRow[]): void => {
      for (const row of rows) {
        for (const group of [...row.groups, ...(row.right ?? [])]) fields.push(...group.fields);
      }
    };
    walk(tab.rows);
    for (const sub of tab.subTabs ?? []) walk(sub.rows);
  }
  return fields;
}

/** Snapshot of every editable value of a dialog. */
export function readSettings(owner: SettingsOwner, tabs: SettingTab[]): Record<string, SettingValue> {
  const data: Record<string, SettingValue> = {};
  for (const field of settingFields(tabs)) if (field.kind !== 'button') data[field.key] = owner.get(field.key);
  return data;
}

/** Writes back only what the user changed. */
export function applySettings(owner: SettingsOwner, before: Record<string, SettingValue>, after: Record<string, SettingValue>): string[] {
  const changed: string[] = [];
  for (const key of Object.keys(after)) {
    if (String(before[key] ?? '') !== String(after[key] ?? '')) { owner.set(key, after[key]); changed.push(key); }
  }
  return changed;
}
