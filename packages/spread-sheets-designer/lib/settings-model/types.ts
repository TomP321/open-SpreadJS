import type { Worksheet } from '../core-internals.ts';

export type SettingValue = boolean | number | string;

/** Known option members used by the worksheet settings adapters, alongside dynamic keys. */
export interface WorksheetSettingOptions extends Record<string, unknown> {
  addColumnButtonOption?: Worksheet['options']['addColumnButtonOption'];
  addRowButtonOption?: Worksheet['options']['addRowButtonOption'];
  gridline?: Worksheet['options']['gridline'];
}

export interface SettingOption {
  text: string;
  value: SettingValue;
}

/** One editable control of a settings dialog. */
export interface SettingField {
  /** Dialog binding path — the public option name the trial writes. */
  key: string;
  kind: 'checkbox' | 'combo' | 'number' | 'color' | 'radio' | 'button';
  /** Row label; checkboxes carry their label after the box. */
  label: string;
  options?: SettingOption[];
  min?: number;
  max?: number;
  /** Text drawn right after the control (the `%` of Tab Strip Ratio). */
  suffix?: string;
  /** Rows the trial indents because they refine the row above them. */
  indent?: boolean;
  /** Caption of a `button` field. */
  text?: string;
  /** Radio group: the trial puts the choices on the label's row (Auto Text). */
  inline?: boolean;
  /** Radio group: how many columns the choices are laid out in. */
  columns?: number;
  /** Control width in px, for the tabs whose editors are narrower than default. */
  width?: number;
}

/** Layout metrics of one dialog tab, read from the trial's open window. */
export interface SettingLayout {
  /** Width of the left band, so the right column starts where the trial's does. */
  column: number;
  /** Label column width in px (rows where a label precedes the editor). */
  label?: number;
  /** Width of the number editors in px. */
  editor?: number;
  /** Width of the combo editors in px (the trial draws them wider than the numbers). */
  combo?: number;
  /** Row pitch in px. */
  row?: number;
}

export interface SettingGroup {
  /** Group title; the trial draws a rule under plain titles. */
  title?: string;
  /** `Selection Policy` and `Header Options` are bordered fieldsets. */
  bordered?: boolean;
  fields: SettingField[];
}

/** One horizontal band of a tab: a left group and an optional right group. */
export interface SettingRow {
  groups: SettingGroup[];
  right?: SettingGroup[];
}

export interface SettingTab {
  key: string;
  text: string;
  rows: SettingRow[];
  /** Sub-tabs, as the Headers tab splits into Column / Row Headers. */
  subTabs?: { key: string; text: string; rows: SettingRow[] }[];
  /** Column geometry of this tab in the trial's window. */
  layout?: SettingLayout;
}

/** Reads and writes one dialog's options on a live workbook or worksheet. */
export interface SettingsOwner {
  get(key: string): SettingValue;
  set(key: string, value: SettingValue): void;
}
