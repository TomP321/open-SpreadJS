import type { Worksheet } from '../worksheet.ts';
import { Style } from '../primitives.ts';
import { getNamedStyle } from '../sheet-cells.ts';
import { setStyle, setStyleName } from '../sheet-styles.ts';

export function setWorksheetStyle(sheet: Worksheet, row: number, col: number, style: Style | null, area: number): void {
  // TASK 134 (battery 3 `namedApply.viaString`): the trial accepts the NAME of a registered
  // named style — `setStyle(r, c, 'NS2')` stores the named-style reference, and reading the
  // cell answers a style carrying the name (with the named style's own properties).
  if (typeof style === 'string') {
    const named =
      getNamedStyle(sheet, style) ??
      (sheet.parent && typeof (sheet.parent as { getNamedStyle?: (n: string) => Style }).getNamedStyle === 'function'
        ? (sheet.parent as { getNamedStyle: (n: string) => Style }).getNamedStyle(style)
        : undefined);
    if (named) setStyleName(sheet, row, col, style, area);
    return;
  }
  setStyle(sheet, row, col, style, area);
}

export function setWorksheetStyleRecord(sheet: Worksheet, row: number, col: number, style: Style | Partial<Style> | null, area: number): void {
  const instance =
    style === null || style === undefined || style instanceof Style
      ? (style as Style | null)
      : Object.assign(new Style(), style);
  setStyle(sheet, row, col, instance, area);
}
