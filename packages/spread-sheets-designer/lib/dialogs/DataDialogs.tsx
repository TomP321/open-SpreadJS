/* Custom bodies for the Data tab dialogs (Sort, Remove Duplicates, Text to
 * Columns wizard, Subtotal, Data Validation highlight). The visual structure
 * follows the trial's runtime DOM observed as black box; all artwork is our
 * own inline SVG. */
export type { BodyProps } from './data-dialog-props.ts';
export { effectiveDataRange } from './data-dialog-selection.ts';
export { SortDialogBody } from './SortDialogBody.tsx';
export { sortDataFromSelection } from './sort-dialog-data.ts';
export { RemoveDuplicatesBody } from './RemoveDuplicatesBody.tsx';
export { duplicateDataFromSelection } from './duplicate-dialog-data.ts';
export { textToColumnsStep } from './TextToColumnsWizard.tsx';
export { TextToColumnsWizard } from './TextToColumnsWizard.tsx';
export { textToColumnsDataFromSelection } from './text-to-columns-selection.ts';
export { paintCanvas } from './paint-preview-canvas.ts';
export { SubtotalDialogBody } from './SubtotalDialogBody.tsx';
export { subtotalDataFromSelection } from './subtotal-dialog-data.ts';
export { HIGHLIGHT_POSITIONS } from './ValidationHighlightBody.tsx';
export { ValidationHighlightBody } from './ValidationHighlightBody.tsx';
export { DV_ICONS } from './validation-highlight-icons.ts';
export { iconDataUrl } from './validation-highlight-icons.ts';
