/**
 * Slicer style objects: SlicerBorder / SlicerStyleInfo / SlicerStyle plus the
 * built-in SlicerStyles and TimelineStyles catalogues. Built-in definitions
 * are stored in `builtin-styles.json` using the token colours ("Accent 1 60")
 * the public API returns from toJSON(); resolveSlicerColor() maps tokens to
 * hex values with the shared table-theme palette.
 */
export { SLICER_BORDER_KEYS } from './style-border.ts';
export { SlicerBorder } from './style-border.ts';
export { SlicerStyleInfo } from './style-info.ts';
export type { SlicerStyleInfoValue } from './style-model.ts';
export { SlicerStyle } from './style-model.ts';
export { TimelineStyle } from './style-timeline.ts';
export { SlicerStyles } from './style-catalogue.ts';
export { TimelineStyles } from './style-catalogue.ts';
export { resolveSlicerColor } from './style-color.ts';
