/**
 * Style-driven cell extras shared by the canvas renderer and the pointer
 * interaction, so hit-testing and painting always agree:
 *  - `cellPadding` insets (CSS shorthand string or plain number)
 *  - `watermark` text with `labelOptions` placement (cell label)
 *  - `decoration` corner folds and icons
 *  - `cellButtons` layout, painting and click hit-testing
 * Official numeric enum values and the GC.Data string aliases are both
 * accepted; everything is normalized to numbers internally.
 */

export type { Insets, CellBox } from './cell-extra-insets.ts';
export { parseInsets, applyInsets } from './cell-extra-insets.ts';
export type { ResolvedButton } from './cell-extra-buttons.ts';
export { resolveButton, visibleButtons } from './cell-extra-buttons.ts';
export type { ButtonRect } from './cell-extra-button-layout.ts';
export {
  layoutButtons,
  buttonBands,
  hitButton,
} from './cell-extra-button-layout.ts';
export { drawButtonGlyph } from './cell-extra-button-glyph.ts';
export { drawButton } from './cell-extra-button-paint.ts';
export { drawWatermark } from './cell-extra-watermark.ts';
export { drawDecoration } from './cell-extra-decoration.ts';
