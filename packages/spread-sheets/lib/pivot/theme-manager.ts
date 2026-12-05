import { CustomThemeManagerBase } from '../features/workbook-managers.ts';
import { PivotTableTheme } from './theme-container.ts';

/**
 * Workbook-wide registry for user-defined pivot themes, available as
 * `workbook.customPivotTableThemes`. Register a named theme to reuse its
 * appearance across reports.
 * @example
 * const theme = workbook.customPivotTableThemes.add('Sales');
 * theme?.headerRowStyle(new GC.Spread.Pivot.PivotTableStyle('#e6f0ff'));
 */
export class CustomPivotTableThemeManager extends CustomThemeManagerBase<PivotTableTheme> {
  /** Registers a supplied theme or creates an empty theme for the given name. */
  add(theme: string | PivotTableTheme): PivotTableTheme | undefined {
    if (typeof theme === 'string') {
      const value = new PivotTableTheme();
      value.name(theme);
      return super.add(value);
    }
    return super.add(theme);
  }
  override all(): PivotTableTheme[] { return super.all(); }
  override get(name: string): PivotTableTheme | undefined { return super.get(name); }
  override remove(name: string): void { super.remove(name); }
  override update(oldThemeName: string, newTheme: PivotTableTheme): void { super.update(oldThemeName, newTheme); }
}
