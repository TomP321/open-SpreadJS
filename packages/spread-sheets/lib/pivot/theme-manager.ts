import { CustomThemeManagerBase } from '../features/workbook-managers.ts';
import { PivotTableTheme } from './theme-container.ts';

/**
 * Registro dei temi pivot definiti dall'utente a livello di workbook, disponibile come
 * `workbook.customPivotTableThemes`. Registra un tema con nome per riutilizzarne
 * l'aspetto in più report.
 * @example
 * const theme = workbook.customPivotTableThemes.add('Sales');
 * theme?.headerRowStyle(new GC.Spread.Pivot.PivotTableStyle('#e6f0ff'));
 */
export class CustomPivotTableThemeManager extends CustomThemeManagerBase<PivotTableTheme> {
  /** Registra il tema fornito o crea un tema vuoto con il nome indicato. */
  add(theme: string | PivotTableTheme): PivotTableTheme | undefined {
    if (typeof theme === 'string') {
      const value = new PivotTableTheme();
      value.name(theme);
      return super.add(value);
    }
    return super.add(theme);
  }
  override all(): PivotTableTheme[] {
    return super.all();
  }
  override get(name: string): PivotTableTheme | undefined {
    return super.get(name);
  }
  override remove(name: string): void {
    super.remove(name);
  }
  override update(oldThemeName: string, newTheme: PivotTableTheme): void {
    super.update(oldThemeName, newTheme);
  }
}
