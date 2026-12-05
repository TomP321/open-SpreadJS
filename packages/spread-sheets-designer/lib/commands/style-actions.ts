/* Cell style commands, grouped by responsibility. */
export { UNDERLINE_DECORATION } from '../dialogs/number-format.ts';
export {
  H,
  formatList,
  fontFamilies,
  fontSizes,
} from './style-actions/style-catalog.ts';
export {
  setStyleProperty,
  applyStyle,
} from './style-actions/style-property.ts';
export {
  setBold,
  setItalic,
  setDecorationToggle,
  setUnderline,
  setDoubleUnderline,
  setFontFamily,
  setFontSizePt,
  effectiveFontSizePt,
} from './style-actions/font.ts';
export { setNumberFormat } from './style-actions/number-format.ts';
export { adjustDecimals } from './style-actions/decimals.ts';
export { setAlignment, setOrientation } from './style-actions/alignment.ts';
export { applyBorder } from './style-actions/border.ts';
export { mergeCenter, unmerge, mergeAcross } from './style-actions/merge.ts';
export {
  normalizeCellButtons,
  normalizeDecoration,
} from './style-actions/decoration.ts';
export { applyFormatCells } from './style-actions/format-cells.ts';
export { applyFormatPainter } from './style-actions/format-painter.ts';
