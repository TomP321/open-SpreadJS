import { TABLE_THEME_JSON } from './table-theme-data.ts';
import { TableTheme } from './table-theme.ts';

/** Static name order of the built-in table themes, exactly as the trial declares them. */
const THEME_NAMES: string[] = [];
for (let i = 1; i <= 21; i++) {
  THEME_NAMES.push(`light${i}`);
  if (i <= 11) THEME_NAMES.push(`dark${i}`);
  THEME_NAMES.push(`medium${i}`);
}
for (let i = 22; i <= 28; i++) THEME_NAMES.push(`medium${i}`);
/** Catalogo di istanze TableTheme predefinite e condivise (chiare, medie, scure e professionali). Crea un nuovo TableTheme per personalizzazioni indipendenti. */
export class TableThemes {
  static [key: string]: unknown;
  constructor() {}
}
for (const name of THEME_NAMES) {
  const data = TABLE_THEME_JSON[name];
  if (!data) continue;
  const theme = new TableTheme(data);
  Object.defineProperty(TableThemes, name, {
    enumerable: true,
    value: theme,
    writable: true,
  });
}
// TASK 97 CH-2: the trial exposes all 24 `professional` themes as real theme objects
// AND lists them in `Object.keys(TableThemes)` after the 60 light/dark/medium entries
// (indices 60..83; re-probed black-box in .probe/tablesheet-comparison runs 2026-11-23 —
// the older probe f40b-professional-full claim of non-enumerability was wrong).
// `professional25` and beyond stay undefined on both sides.
for (let i = 1; i <= 24; i++) {
  const name = `professional${i}`;
  const data = TABLE_THEME_JSON[name];
  if (!data) continue;
  Object.defineProperty(TableThemes, name, {
    enumerable: true,
    value: new TableTheme(data),
    writable: true,
  });
}

export function themeByName(name: string): TableTheme | undefined {
  const lower = name.toLowerCase();
  // Static catalog entries are installed dynamically and remain writable.
  return (TableThemes[lower] as TableTheme | undefined) ?? undefined;
}
