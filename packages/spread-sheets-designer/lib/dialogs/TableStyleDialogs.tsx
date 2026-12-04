/* New Table Style dialog (Format Table gallery footer). Layout and behaviour follow
 * the running v19 trial measured black-box (docs/STATUS.md, TASK 65):
 *  - 589 x 422 dialog: "Name:" row, a "Table Element:" fieldset with a 13-item list
 *    (24 px rows, 394 x 208 box) and Format.../Clear centred below it, a "Preview"
 *    fieldset (121 x 101 canvas) and a "Stripe Size" fieldset (combo 1..7) that only
 *    the four stripe elements show; OK/Cancel footer.
 *  - Format... opens the Format Cells dialog with the Font/Border/Fill tabs only;
 *    OK stores the style for the selected element (one dialog at a time, so the
 *    draft lives on the designer and the dialog re-opens with it).
 *  - OK builds a `GC.Spread.Sheets.Tables.TableTheme` through the public API and
 *    registers it with `workbook.customTableThemes.add(…)`; the gallery then lists
 *    it in a "Custom" section and applies it like a built-in theme.
 * Every pixel of the preview is our own vector drawing (dashes/bands), never a copy. */
export { TABLE_STYLE_ELEMENTS } from './table-style-elements.ts';
export type { TableBorderStyle } from './table-element-style.ts';
export type { TableElementStyle } from './table-element-style.ts';
export { emptyTableElementStyle } from './table-element-style.ts';
export { tableElementStyleJSON } from './table-element-style.ts';
export { tableElementStyleFromRecord } from './table-element-style.ts';
export { tableElementStyleFromJSON } from './table-element-style.ts';
export { buildTableTheme } from './build-table-theme.ts';
export { PREVIEW_COLUMNS } from './table-preview-grid.ts';
export { PREVIEW_ROWS } from './table-preview-grid.ts';
export { previewCellMatches } from './table-preview-grid.ts';
export type { PreviewTheme } from './table-preview-paint.ts';
export { drawTablePreview } from './draw-table-preview.ts';
export type { TablePreviewProps } from './TablePreview.tsx';
export { TablePreview } from './TablePreview.tsx';
export type { TableStyleDraft } from './table-style-draft.ts';
export { tableStyleDraft } from './table-style-draft.ts';
export { NewTableStyleBody } from './NewTableStyleBody.tsx';
export { customTableThemeTiles } from './custom-table-themes.ts';
export { clearCustomTableThemes } from './custom-table-themes.ts';
export { PIVOT_STYLE_ELEMENTS } from './pivot-style-elements.ts';
export { buildPivotTheme } from './build-pivot-theme.ts';
export { pivotPreviewCellMatches } from './pivot-preview-grid.ts';
export { pivotElementStyle } from './pivot-element-style.ts';
export { NewPivotStyleBody } from './NewPivotStyleBody.tsx';
export { customPivotThemeTiles } from './custom-pivot-themes.ts';
