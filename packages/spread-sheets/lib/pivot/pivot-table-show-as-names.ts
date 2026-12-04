/** `PivotShowDataAs` mode -> the JSON name the trial writes on `dataFields[].showDataAs`. */
export const SHOW_DATA_AS_NAMES: Record<number | string, string> = {
  0: 'normal', 1: 'percentOfTotal', 2: 'percentOfRow', 3: 'percentOfCol', 4: 'percent',
  5: 'percentOfParentRow', 6: 'percentOfParentCol', 7: 'percentOfParent', 8: 'difference',
  9: 'percentDiff', 10: 'runTotal', 11: 'rankSmallest', 12: 'rankLargest',
  13: 'percentOfRunningTotal', 14: 'index', 15: 'differenceFrom', 16: 'percentDiffFrom',
  17: 'runningTotalIn', 18: 'rankOrderedAscending', 19: 'rankOrderedDescending',
  normal: 'normal', percentOfTotal: 'percentOfTotal', percentOfRow: 'percentOfRow',
  percentOfCol: 'percentOfCol', percent: 'percent', percentOfParentRow: 'percentOfParentRow',
  percentOfParentCol: 'percentOfParentCol', percentOfParent: 'percentOfParent',
  difference: 'difference', percentDiff: 'percentDiff', runTotal: 'runTotal',
  rankSmallest: 'rankSmallest', rankLargest: 'rankLargest',
  percentOfRunningTotal: 'percentOfRunningTotal', index: 'index',
};
