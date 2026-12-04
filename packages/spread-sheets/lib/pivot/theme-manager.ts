import { CustomThemeManagerBase } from '../features/workbook-managers.ts';
import { PivotTableTheme } from './theme-container.ts';

/**
 * Workbook-level store of custom pivot themes
 * (`spread.customPivotTableThemes`). Extends the shared `CustomThemeManagerBase`
 * (as the official contract declares); `add` accepts a plain name and creates an
 * empty theme carrying it, like the table manager. The add/get/remove/update
 * members are re-declared own members (the official d.ts repeats them per class,
 * the same pattern as `CustomTableThemeManager`).
 */
export class CustomPivotTableThemeManager extends CustomThemeManagerBase<PivotTableTheme> {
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
