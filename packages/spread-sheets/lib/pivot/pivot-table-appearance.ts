import { PivotTableLayoutType } from './types.ts';
import { PivotTableTheme } from './theme.ts';
import { getBuiltInTheme, resolveTheme, themeKeyOf } from './pivot-table-style-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotAppearanceMethods = {
  layoutType(type?: PivotTableLayoutType): PivotTableLayoutType {
    if (type === undefined) return this.layout;
    this.layout = type as PivotTableLayoutType;
    this._apply();
    return this.layout;
  },
  theme(theme?: string | PivotTableTheme): void | PivotTableTheme {
    if (theme === undefined) return this.themeObject ?? getBuiltInTheme(this.themeKey);
    const resolved = resolveTheme(theme, this.sheet);
    if (resolved) {
      this.themeObject = resolved;
      this.themeKey = themeKeyOf(resolved);
      this._apply();
    }
  },
  getThemeName(): string | undefined {
    const theme = this.themeObject ?? getBuiltInTheme(this.themeKey);
    return theme ? String(theme.name()) : undefined;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotAppearanceApi {
  layoutType(type?: PivotTableLayoutType): PivotTableLayoutType;
  theme(theme?: string | PivotTableTheme): void | PivotTableTheme;
  getThemeName(): string | undefined;
}
