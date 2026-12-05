/* ---------------------------------------------------------------- preview --- */

/** The preview grid: 5 columns x 6 rows (header, four banded rows, total row). */
export const PREVIEW_COLUMNS = 5;
export const PREVIEW_ROWS = 6;

/** True when `key` paints the preview cell at (row, col) of the 5 x 6 grid. */
export function previewCellMatches(
  key: string,
  row: number,
  col: number,
): boolean {
  const lastCol = PREVIEW_COLUMNS - 1;
  const dataRow = row - 1;
  switch (key) {
    case 'wholeTableStyle':
      return true;
    case 'headerRowStyle':
      return row === 0;
    case 'footerRowStyle':
      return row === PREVIEW_ROWS - 1;
    case 'firstHeaderCellStyle':
      return row === 0 && col === 0;
    case 'lastHeaderCellStyle':
      return row === 0 && col === lastCol;
    case 'firstFooterCellStyle':
      return row === PREVIEW_ROWS - 1 && col === 0;
    case 'lastFooterCellStyle':
      return row === PREVIEW_ROWS - 1 && col === lastCol;
    case 'highlightFirstColumnStyle':
      return col === 0;
    case 'highlightLastColumnStyle':
      return col === lastCol;
    case 'firstRowStripStyle':
      return dataRow >= 0 && dataRow < 4 && dataRow % 2 === 0;
    case 'secondRowStripStyle':
      return dataRow >= 0 && dataRow < 4 && dataRow % 2 === 1;
    case 'firstColumnStripStyle':
      return col > 0 && col < lastCol && (col - 1) % 2 === 0;
    case 'secondColumnStripStyle':
      return col > 0 && col < lastCol && (col - 1) % 2 === 1;
    default:
      return false;
  }
}
