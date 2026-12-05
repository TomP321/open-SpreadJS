/* ------------------------------------------- TASK 93: New Pivot Style --- */

/* The trial's "New Pivot Table Style" dialog (589 x 417, measured black-box):
 * Name input (59,49 511x24), "Pivot Table Element:" list (22,116 394x208, 25
 * rows of 24 px, scrollable), Format/Clear centred below (y324), a Preview
 * grid and a Stripe Size combo for the four stripe elements, OK/Cancel. */
export const PIVOT_STYLE_ELEMENTS: {
  label: string;
  key: string;
  stripe?: string;
}[] = [
  { label: 'Whole Table', key: 'wholeTableStyle' },
  { label: 'Report Filter Labels', key: 'reportFilterLabelsStyle' },
  { label: 'Report Filter Values', key: 'reportFilterValuesStyle' },
  {
    label: 'First Column stripe',
    key: 'firstColumnStripeStyle',
    stripe: 'firstColumnStripSize',
  },
  { label: 'Second Column Stripe', key: 'secondColumnStripeStyle' },
  {
    label: 'First Row Stripe',
    key: 'firstRowStripeStyle',
    stripe: 'firstRowStripSize',
  },
  { label: 'Second Row Stripe', key: 'secondRowStripeStyle' },
  { label: 'First Column', key: 'firstColumnStyle' },
  { label: 'Header Row', key: 'headerRowStyle' },
  { label: 'First Header Cell', key: 'firstHeaderCellStyle' },
  { label: 'Subtotal Column 1', key: 'subtotalColumn1Style' },
  { label: 'Subtotal Column 2', key: 'subtotalColumn2Style' },
  { label: 'Subtotal Column 3', key: 'subtotalColumn3Style' },
  { label: 'Blank Row', key: 'blankRowStyle' },
  { label: 'Subtotal Row 1', key: 'subtotalRow1Style' },
  { label: 'Subtotal Row 2', key: 'subtotalRow2Style' },
  { label: 'Subtotal Row 3', key: 'subtotalRow3Style' },
  { label: 'Column SubHeading 1', key: 'columnSubheading1Style' },
  { label: 'Column SubHeading 2', key: 'columnSubheading2Style' },
  { label: 'Column SubHeading 3', key: 'columnSubheading3Style' },
  { label: 'Row SubHeading 1', key: 'rowSubheading1Style' },
  { label: 'Row SubHeading 2', key: 'rowSubheading2Style' },
  { label: 'Row SubHeading 3', key: 'rowSubheading3Style' },
  { label: 'Grand Total Column', key: 'grandTotalColumnStyle' },
  { label: 'Grand Total Row', key: 'grandTotalRowStyle' },
];
