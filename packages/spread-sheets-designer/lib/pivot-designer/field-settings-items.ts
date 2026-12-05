/** The trial's summarize list, in the dialog's order (GC.Pivot.SubtotalType values).
 * `text` stays the stable identity stored in the pivot model; `labelKey` is the
 * `dialogs.*` resource slot of the display caption (TASK 87). */
export const SUBTOTAL_ITEMS = [
  { text: 'Sum', value: 8, labelKey: 'sum' },
  { text: 'Count', value: 1, labelKey: 'count' },
  { text: 'Average', value: 0, labelKey: 'average' },
  { text: 'Max', value: 3, labelKey: 'max' },
  { text: 'Min', value: 4, labelKey: 'min' },
  { text: 'Product', value: 5, labelKey: 'product' },
  { text: 'Count Numbers', value: 2, labelKey: 'countNumbers' },
  { text: 'StdDev', value: 6, labelKey: 'stdDev' },
  { text: 'StdDevp', value: 7, labelKey: 'stdDevp' },
  { text: 'Var', value: 9, labelKey: 'var' },
  { text: 'Varp', value: 10, labelKey: 'varp' },
];

/** The trial's `Show Value As` list (dialog captions; GC.Pivot.PivotShowDataAs values). */
export const SHOW_DATA_AS_ITEMS = [
  { text: 'No Calculation', value: 0, labelKey: 'noCalculation' },
  { text: '% of Grand Total', value: 1, labelKey: 'percentOfGrandTotal' },
  { text: '% of Column Total', value: 3, labelKey: 'percentOfColumnTotal' },
  { text: '% of Row Total', value: 2, labelKey: 'percentOfRowTotal' },
  { text: '% Of ...', value: 4, labelKey: 'percentOf' },
  {
    text: '% of Parent Row Total',
    value: 5,
    labelKey: 'percentOfParentRowTotal',
  },
  {
    text: '% of Parent Column Total',
    value: 6,
    labelKey: 'percentOfParentColumnTotal',
  },
  { text: '% of Parent Total ...', value: 7, labelKey: 'percentOfParentTotal' },
  { text: 'Difference From ...', value: 8, labelKey: 'differenceFrom' },
  {
    text: '% Difference From ...',
    value: 9,
    labelKey: 'percentDifferenceFrom',
  },
  { text: 'Running Total In ...', value: 10, labelKey: 'runningTotalIn' },
  {
    text: '% Running Total In ...',
    value: 11,
    labelKey: 'percentRunningTotalIn',
  },
  {
    text: 'Rank Smallest to Largest ...',
    value: 12,
    labelKey: 'rankSmallestToLargest',
  },
  {
    text: 'Rank Largest to Smallest ...',
    value: 13,
    labelKey: 'rankLargestToSmallest',
  },
  { text: 'Index', value: 14, labelKey: 'index' },
];
