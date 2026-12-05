/** The table-theme style key of every element of the trial's element list. */
export const TABLE_STYLE_ELEMENTS: {
  label: string;
  key: string;
  stripe?: string;
}[] = [
  { label: 'Whole Table', key: 'wholeTableStyle' },
  {
    label: 'First Column Stripe',
    key: 'firstColumnStripStyle',
    stripe: 'firstColumnStripSize',
  },
  {
    label: 'Second Column Stripe',
    key: 'secondColumnStripStyle',
    stripe: 'secondColumnStripSize',
  },
  {
    label: 'First Row Stripe',
    key: 'firstRowStripStyle',
    stripe: 'firstRowStripSize',
  },
  {
    label: 'Second Row Stripe',
    key: 'secondRowStripStyle',
    stripe: 'secondRowStripSize',
  },
  { label: 'Last Column', key: 'highlightLastColumnStyle' },
  { label: 'First Column', key: 'highlightFirstColumnStyle' },
  { label: 'Header Row', key: 'headerRowStyle' },
  { label: 'Total Row', key: 'footerRowStyle' },
  { label: 'First Header Cell', key: 'firstHeaderCellStyle' },
  { label: 'Last Header Cell', key: 'lastHeaderCellStyle' },
  { label: 'First Footer Cell', key: 'firstFooterCellStyle' },
  { label: 'Last Footer Cell', key: 'lastFooterCellStyle' },
];
