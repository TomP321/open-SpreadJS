/**
 * Sheet presentation API of `Worksheet`: theme, print settings (printInfo,
 * print area, manual page breaks, print line) and the background image.
 * Bodies moved out of `worksheet.ts` unchanged (`this` renamed to the `sheet`
 * parameter; `return this` becomes `return sheet` and the class-side
 * delegator casts the chained result back to `this`).
 */
export { printInfo } from './sheet-print/print-info.ts';
export {
  _setPrintAreaRange,
  _clearPrintAreaName,
} from './sheet-print/print-area.ts';
export {
  setRowPageBreak,
  getRowPageBreak,
  setColumnPageBreak,
  getColumnPageBreak,
  _pageBreakIndices,
  _manualPageBreaks,
} from './sheet-print/page-breaks.ts';
export { isPrintLineVisible } from './sheet-print/print-lines.ts';
export {
  backgroundImage,
  _backgroundImageJSON,
  getBackgroundImageInfo,
} from './sheet-print/background-image.ts';
export {
  currentTheme,
  _themeValue,
  _themeFonts,
  _themePalette,
} from './sheet-print/theme.ts';
export { visible } from './sheet-print/visibility.ts';
export { zoom, _setZoomFactor } from './sheet-print/zoom.ts';
export {
  tabColor,
  showRowOutline,
  showColumnOutline,
} from './sheet-print/tab-outline.ts';
