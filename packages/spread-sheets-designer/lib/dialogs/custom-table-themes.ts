import type { DesignerApi as Designer } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';
import type { PreviewTheme } from './table-preview-paint.ts';
import {
  type TableElementStyle,
  tableElementStyleFromJSON,
} from './table-element-style.ts';
import { TABLE_STYLE_ELEMENTS } from './table-style-elements.ts';

/** The `Format Table` gallery's Custom section tiles (same painter, 61 x 46). */
export function customTableThemeTiles(
  designer: Designer,
): { name: string; theme: PreviewTheme }[] {
  const workbook = designer.getWorkbook();
  const themes = workbook.customTableThemes.all();
  return themes.map((theme) => {
    const json = recordView(theme.toJSON() ?? {});
    const styles: Record<string, TableElementStyle> = {};
    for (const element of TABLE_STYLE_ELEMENTS) {
      if (json[element.key])
        styles[element.key] = tableElementStyleFromJSON(json[element.key]);
    }
    return { name: String(theme.name()), theme: { styles } };
  });
}

/** Removes every custom table style the workbook carries (the gallery's Clear). */
export function clearCustomTableThemes(designer: Designer): void {
  const manager = designer.getWorkbook().customTableThemes;
  for (const theme of [...manager.all()]) manager.remove(String(theme.name()));
}
