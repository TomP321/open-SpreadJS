import { PREVIEW_COLUMNS, PREVIEW_ROWS } from './table-preview-grid.ts';

/** True when the PIVOT element paints the preview cell (row, col) of the 5 x 6 grid. */
export function pivotPreviewCellMatches(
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
    case 'firstHeaderCellStyle':
      return row === 0 && col === 0;
    case 'firstColumnStyle':
      return col === 0;
    case 'firstRowStripeStyle':
      return dataRow >= 0 && dataRow < 4 && dataRow % 2 === 0;
    case 'secondRowStripeStyle':
      return dataRow >= 0 && dataRow < 4 && dataRow % 2 === 1;
    case 'firstColumnStripeStyle':
      return col > 0 && col < lastCol && (col - 1) % 2 === 0;
    case 'secondColumnStripeStyle':
      return col > 0 && col < lastCol && (col - 1) % 2 === 1;
    case 'grandTotalRowStyle':
      return row === PREVIEW_ROWS - 1;
    case 'grandTotalColumnStyle':
      return col === lastCol;
    default:
      return false;
  }
}
