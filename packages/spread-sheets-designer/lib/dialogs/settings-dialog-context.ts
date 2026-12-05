import { createContext, useContext } from 'react';
import type { DesignerApi } from '../designer-api.ts';
import type { SettingField, SettingValue } from '../settings-model.ts';

export interface SettingsDialogData {
  tabOption?: string;
  subTabOption?: string;
  values?: Record<string, SettingValue>;
  /** Custom Lists tab: the list currently highlighted in the left gallery. */
  customListIndex?: number;
  customListText?: string;
  /** Custom Lists tab: the user lists edited in the dialog (built-ins aside). */
  customLists?: string[][];
  /** Named Patterns tab. */
  patternName?: string;
  patternValue?: string;
  /** Named Patterns tab: the patterns edited in the dialog. */
  patterns?: { name: string; pattern: string }[];
}

interface SettingsDialogState {
  designer: DesignerApi;
  data: SettingsDialogData;
  update: (path: string | undefined, value: unknown) => void;
  onAction: (field: SettingField) => void;
  setValue: (key: string, value: SettingValue) => void;
}

/** Each SettingsBody owns its own draft and actions, even with overlapping dialogs. */
export const SettingsDialogContext = createContext<SettingsDialogState | null>(
  null,
);

export function useSettingsDialogContext(): SettingsDialogState {
  const state = useContext(SettingsDialogContext);
  if (!state) throw new Error('Settings editor requires a SettingsBody');
  return state;
}
