import { originalDeclarationDoc } from './contract-docs.ts';

const formattingClassSources = {
  'GC.Spread.Formatter.FormatterBase': 'formatter-base.ts',
  'GC.Spread.Formatter.GeneralFormatter': 'formatter-general.ts',
  'GC.Spread.Common.CultureInfo': 'culture-info.ts',
  'GC.Spread.Common.CultureManager': 'culture-manager.ts',
  'GC.Spread.Sheets.ColorScheme': 'theme-color-scheme.ts',
  'GC.Spread.Sheets.Theme': 'theme-class.ts',
  'GC.Spread.Sheets.ThemeFont': 'theme-font.ts',
  'GC.Spread.Sheets.ThemeColors': 'theme-gallery.ts',
  'GC.Spread.Sheets.ThemeFonts': 'theme-gallery.ts',
  'GC.Spread.Sheets.Themes': 'theme-table.ts',
  'GC.Spread.Sheets.CustomThemeManagerBase': 'features/custom-theme-manager.ts',
};

/** Original class-level documentation for formatting, culture and theme APIs. */
export function formattingContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [qualifiedName, file] of Object.entries(formattingClassSources)) {
    const name = qualifiedName.split('.').at(-1)!;
    docs.set(qualifiedName, originalDeclarationDoc(name, file));
  }
  return docs;
}
