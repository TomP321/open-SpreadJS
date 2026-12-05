/** Units of a width measured on the reference, in px of the default 24 px control height. */
const px = (width: number): number => width / 24;
/** Units that were defined against the former 32 px control height, kept at the same pixel width. */
const legacy = (units: number): number => (units * 4) / 3;

/** Preferred widths of simple template bodies, in units of the consumer's controlHeight (24 px in the default theme).
 * The modal limits the actual width to the viewport and the fields wrap.
 */
export const compactTemplateWidths: ReadonlyMap<string, number> = new Map([
  ['rowHeightDialogTemplate', px(229.4)],
  ['columnWidthDialogTemplate', px(242)],
  ['defaultRowHeightDialogTemplate', px(276.8)],
  ['defaultColumnWidthDialogTemplate', px(291.4)],
  ['insertTableDialogTemplate', px(201)],
  ['GoalSeekDialogTemplate', px(336)],
  ['GoalSeekStatusDialogTemplate', legacy(14)],
  ['protectSheetDialogTemplate', px(276)],
  ['unprotectSheetDialogTemplate', legacy(10)],
  ['confirmPasswordDialogTemplate', legacy(14)],
  ['protectWorkbookDialog', legacy(12)],
  ['formatCommentDialogTemplate', legacy(14)],
  ['cellTagDialogTemplate', legacy(12)],
  ['defaultValueDialogTemplate', legacy(12)],
  ['richTextDialogTemplate', legacy(18)],
  ['transformCellsDialogTemplate', legacy(14)],
  ['headerCellsDialogTemplate', legacy(16)],
  ['outlineColumnDialogTemplate', legacy(12)],
  ['cellTemplateDialogTemplate', legacy(12)],
  ['newCellStyleDialogTemplate', legacy(12)],
  ['shapeHyperlinkDialogTemplate', legacy(14)],
  ['group', legacy(10)],
  ['ungroup', legacy(10)],
  ['renameSheetDialog', legacy(12)],
  ['sheetTagDialog', legacy(12)],
  ['moveOrCopySheetDialog', legacy(12)],
  ['unhideSheetTemplate', legacy(12)],
  ['tabColorDialog', legacy(12)],
  ['shapeSizeDialogTemplate', legacy(12)],
  ['cameraShapeDialogTemplate', legacy(12)],
  ['formatChartAreaDialogTemplate', legacy(12)],
  ['resizeTableDialogTemplate', legacy(16)],
  ['sparklineWeightDialogTemplate', legacy(12)],
  ['chartAltTextDialogTemplate', legacy(14)],
]);
