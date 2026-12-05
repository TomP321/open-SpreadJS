import type { DesignerApi as Designer } from '../designer-api.ts';
import { recordView } from '../core-internals.ts';
import type { PreviewTheme } from './table-preview-paint.ts';
import {
  type TableElementStyle,
  tableElementStyleFromJSON,
} from './table-element-style.ts';
import { PIVOT_STYLE_ELEMENTS } from './pivot-style-elements.ts';
import { pivotPreviewCellMatches } from './pivot-preview-grid.ts';

/** The pivot gallery's Custom section tiles (same painter as the dialog preview). */
export function customPivotThemeTiles(
  designer: Designer,
): { name: string; theme: PreviewTheme }[] {
  const manager = designer.getWorkbook().customPivotTableThemes;
  return (manager.all?.() ?? []).map((theme) => {
    const json = recordView(theme.toJSON?.() ?? {});
    const styles: Record<string, TableElementStyle> = {};
    for (const element of PIVOT_STYLE_ELEMENTS)
      if (json[element.key])
        styles[element.key] = tableElementStyleFromJSON(json[element.key]);
    const sizes: Record<string, number> = {};
    for (const key of ['firstColumnStripSize', 'firstRowStripSize'])
      if (json[key] !== undefined) sizes[key] = Number(json[key]);
    return {
      name: String(theme.name()),
      theme: { styles, sizes, matches: pivotPreviewCellMatches },
    };
  });
}
