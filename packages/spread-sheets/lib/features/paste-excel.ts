/**
 * TASK 112 item 3 — the Excel-for-Windows clipboard.
 *
 * Excel copies a selection as `text/plain` (tab separated values) *and* `text/html`: a `<table>`
 * whose cells carry the cell format in an `mso-number-format` CSS declaration (defined per class
 * in the sheet's `<style id="WorkbookStyles">` block), the font/colour/alignment in ordinary CSS,
 * merges as `colspan`/`rowspan` plus a continuation `<td style='mso-data-placement:same-cell'>`,
 * and dates/numbers as their *displayed* text (`x:num` holds the raw serial, Excel's own display
 * string is the element text).
 *
 * Everything below was measured black-box on the official trial (`.probe/t112` clipboard scans,
 * `apps/designer-compare` `?side=official&platform=win`, en-US locale, dpr 1):
 *  - the value comes from the DISPLAYED text, never from `x:num` (`x:num="9876.543"` + `$9,876.54`
 *    stores 9876.54);
 *  - `colspan`/`rowspan` become real merged ranges again (measured `[[8,0,1,2],[13,0,2,1]]` for a
 *    two-column header and a two-row cell); the anchor keeps the value, the covered positions keep
 *    only the style — which is also where the `<td style='mso-data-placement:same-cell'>` fillers
 *    Excel writes land, one grid position AFTER the merged area;
 *  - the grid walk honours `colspan`/`rowspan` (a continuation `<td>` lands AFTER the colspan, a
 *    `rowspan` covers the rows below), so the pasted rectangle can be wider than the visible data;
 *  - every grid position gets a style with `wordWrap: true` and `vAlign: middle`, and an explicit
 *    9pt (= 12px) font: the family from the cell's CSS class when it has one, otherwise the
 *    component default `'Segoe UI', Helvetica, Verdana, sans-serif`;
 *  - text values are re-typed on paste (the "auto formatter"): `1,234` → 1234 `#,##0`,
 *    `1,234.50` → 1234.5 `#,##0.00`, `12.50%` → 0.125 `0.00%`, `$9,876.54` → 9876.54
 *    `$#,##0.00;[Red]($#,##0.00)`, `($1,234.56)` → -1234.56 `#,##0.00`, `1e5` → 100000 `0.00E+00`,
 *    `12/31/2024` → date `M/d/yyyy`, `12/31/2024 3:45 PM` → `M/d/yyyy h:mm`, `3:45 PM` → `h:mm tt`,
 *    `10-5` → 5 Oct of the current year `d-mmm`, while `1.234,56`, `1.234.567`, `5/12`, `@foo` and
 *    plain words stay text; a leading `+`/`-` makes the text a FORMULA (`-42.5` → formula `-42.5`).
 *  - `mso-number-format` from the clipboard wins over the auto-detected pattern.
 */

export type {
  PastedCellStyle,
  PastedCell,
  PastedValue,
} from './paste-excel-types.ts';
export { parseExcelHtml } from './paste-excel-html.ts';
export { detectPastedText } from './paste-excel-value.ts';
