import type { SettingField, SettingOption } from './types.ts';

/** TASK 87: dialog captions are placeholders under res.settings, resolved by the dialog host. */
export const sr = (key: string): string => `\${res.settings.${key}}`;

export const check = (key: string, label: string): SettingField => ({
  key,
  kind: 'checkbox',
  label,
});
export const num = (
  key: string,
  label: string,
  extra: Partial<SettingField> = {},
): SettingField => ({ key, kind: 'number', label, ...extra });
export const pick = (
  key: string,
  label: string,
  options: SettingOption[],
  extra: Partial<SettingField> = {},
): SettingField => ({ key, kind: 'combo', label, options, ...extra });
export const action = (
  key: string,
  label: string,
  text: string,
): SettingField => ({ key, kind: 'button', label, text });
