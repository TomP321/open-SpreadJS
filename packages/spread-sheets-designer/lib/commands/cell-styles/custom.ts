import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Style } from '../../core-internals.ts';
import { CELL_STYLES } from './gallery.ts';
import { cellTypeStyleTemplateNames } from './templates.ts';

/** Gallery "Custom" section entries: workbook named styles that are not gallery tiles or templates. */
export function customCellStyles(
  d: Designer,
): { name: string; foreColor?: string; backColor?: string; font?: string }[] {
  const builtin = new Set(CELL_STYLES.map((s) => s.name.toLowerCase()));
  const templates = new Set(cellTypeStyleTemplateNames);
  let styles: Style[] = [];
  try {
    styles = d.getWorkbook().getNamedStyles() ?? [];
  } catch {
    return [];
  }
  return styles
    .map((style) => ({
      name: String(style.name ?? ''),
      foreColor:
        typeof style.foreColor === 'string' && style.foreColor
          ? style.foreColor
          : undefined,
      backColor:
        typeof style.backColor === 'string' && style.backColor
          ? style.backColor
          : undefined,
      font:
        typeof style.font === 'string' && style.font ? style.font : undefined,
    }))
    .filter(
      (entry) =>
        entry.name &&
        !templates.has(entry.name) &&
        !builtin.has(entry.name.toLowerCase()),
    );
}
