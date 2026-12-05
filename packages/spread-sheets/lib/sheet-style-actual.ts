import { SheetArea, VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import type { JsonRecord } from './serialization.ts';
import { Style, recomposeFont } from './primitives.ts';
import { resolveStyleLevel } from './sheet-style-level.ts';
import { formatSectionColorAt } from './sheet-style-section-color.ts';
import {
  resolveThemeSlots,
  resolveThemeFont,
  resolveThemeReferences,
} from './sheet-style-theme.ts';

export function getActualStyle(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
  _sheetStyleOnly = false,
): Style {
  const data = sheet.area(area);
  // The trial centres header labels: its header areas resolve to hAlign/vAlign center.
  const header = area === SheetArea.rowHeader || area === SheetArea.colHeader;
  const result = Object.assign(new Style(), {
    hAlign: header ? 1 : 3,
    vAlign: header ? 1 : 0,
    // TASK 90 round 2 (`.probe/t90/rangefont-r1.json` / `rangefont2-r1.json`, measured): the
    // trial's workbook CONSTRUCTOR option `font` (not in the contract options interfaces) is
    // stored but never participates in style resolution - with `{font:'bold 16px Arial'}` its
    // getActualStyle(0,0).font is still `14.6667px Calibri` (theme body font, themeFont 'Body').
    font: '14.6667px Calibri',
    themeFont: 'Body',
    locked: true,
    hidden: false,
    imeMode: 1,
  });
  const levels: JsonRecord[] = [];
  for (const style of [
    data.defaultStyle,
    data.colStyles.get(col),
    data.rowStyles.get(row),
  ])
    levels.push(resolveStyleLevel(sheet, style));
  if (area === VIEW && row >= 0 && col >= 0 && sheet.tables._hasAny()) {
    const tableStyle = sheet._tableStyleAt(row, col);
    if (tableStyle) levels.push(resolveStyleLevel(sheet, tableStyle));
  }
  // TASK 115 (official trial probe, `.probe/t115` dump off-fmt): a number-format section
  // colour (`…;[Red](#,##0.00)` on a negative value) resolves as a cascade level —
  // `getActualStyle(0,4).foreColor === 'Red'` — with the raw colour token verbatim.
  // It sits ABOVE the inherited levels (table style included) but BELOW the cell's own
  // style, so an explicit `foreColor` on the cell still wins (Excel semantics).
  const cellStyleLevel = resolveStyleLevel(
    sheet,
    sheet.cell(row, col, area)?.style,
  );
  const formatSectionColor = formatSectionColorAt(
    sheet,
    row,
    col,
    area,
    levels,
    cellStyleLevel,
  );
  levels.push(cellStyleLevel);
  if (area === VIEW && row >= 0 && col >= 0) {
    const conditional = sheet.conditionalFormats.styleFor(
      row,
      col,
      sheet.getValue(row, col),
    );
    if (conditional) levels.push(resolveStyleLevel(sheet, conditional));
  }
  for (const level of levels) Object.assign(result, level);
  // The section colour lands between the inherited levels and a real cell colour: a
  // cascaded (or explicit-auto) null foreColor gives way to it, an explicit colour does not.
  if (formatSectionColor !== undefined && result.foreColor == null)
    result.foreColor = formatSectionColor;
  resolveThemeSlots(sheet, result);
  resolveThemeFont(sheet, result, levels);
  // TASK 107 (measured on the trial): a theme colour REFERENCE is resolved through the sheet
  // theme when the style is READ — `backColor('Accent 1')` then `backColor()` reports
  // `#5b9bd5` and `borderBottom()` reports `{color:'#ddebf7', style:1}` — while `getStyle()`
  // and the workbook JSON keep writing the name (`{"backColor":"Accent 1"}`). The resolved
  // border objects are COPIES: the stored style's own LineBorder instances are never touched.
  resolveThemeReferences(sheet, result);
  // TASK 90: the resolved style reports the shorthand the merged parts compose into, never a
  // remembered raw fragment (`font:'bold'` -> `bold 14.6667px Calibri`), like the trial.
  recomposeFont(result);
  return result;
}
