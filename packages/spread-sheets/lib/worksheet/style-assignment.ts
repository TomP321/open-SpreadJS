import type { Worksheet } from '../worksheet.ts';
import { Style } from '../primitives.ts';
import { getNamedStyle } from '../sheet-cells.ts';
import { setStyle, setStyleName } from '../sheet-styles.ts';

export function setWorksheetStyle(
  sheet: Worksheet,
  row: number,
  col: number,
  style: Style | null,
  area: number,
): void {
  // TASK 134 (battery 3 `namedApply.viaString`): the trial accepts the NAME of a registered
  // named style — `setStyle(r, c, 'NS2')` stores the named-style reference, and reading the
  // cell answers a style carrying the name (with the named style's own properties).
  if (typeof style === 'string') {
    const named =
      getNamedStyle(sheet, style) ??
      (sheet.parent && typeof sheet.parent.getNamedStyle === 'function'
        ? sheet.parent.getNamedStyle(style)
        : undefined);
    if (named) setStyleName(sheet, row, col, style, area);
    return;
  }
  setStyle(sheet, row, col, style, area);
}

export function setWorksheetStyleRecord(
  sheet: Worksheet,
  row: number,
  col: number,
  style: Style | Partial<Style> | null,
  area: number,
): void {
  // Preserve the runtime undefined passthrough despite the public signature excluding it.
  const instance =
    style === null || style === undefined || style instanceof Style
      ? style
      : Object.assign(new Style(), style);
  setStyle(sheet, row, col, instance, area);
}
