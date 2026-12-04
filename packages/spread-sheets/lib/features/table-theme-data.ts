// Table theme definitions observed through the public TableThemes API.
// Theme colour tokens resolve against the default Office palette.

export type { ThemeJSON, ThemeStyleJSON } from './table-theme-types.ts';
import type { ThemeJSON } from './table-theme-types.ts';
import { TABLE_THEME_JSON_DARK } from './table-theme-dark.ts';
import { TABLE_THEME_JSON_LIGHT } from './table-theme-light.ts';
import { TABLE_THEME_JSON_MEDIUM } from './table-theme-medium.ts';
import { TABLE_THEME_JSON_PROFESSIONAL } from './table-theme-professional.ts';

export const TABLE_THEME_JSON: Record<string, ThemeJSON> = {
  ...TABLE_THEME_JSON_DARK,
  ...TABLE_THEME_JSON_LIGHT,
  ...TABLE_THEME_JSON_MEDIUM,
  ...TABLE_THEME_JSON_PROFESSIONAL,
};
;

export { THEME_COLORS } from './table-theme-colors.ts';
export { THEME_COLORS_2013 } from './table-theme-colors-2013.ts';
