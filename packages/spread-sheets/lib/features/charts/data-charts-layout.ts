/** public ChartType -> internal layoutId (trial-observed). */
export const DATA_LAYOUT_ID: Record<number, number> = {
  53: 16,
  54: 17,
  55: 18,
  56: 19,
  57: 20,
  58: 21,
  59: 22,
};
/** layoutId -> public ChartType. */
export const LAYOUT_PUBLIC_TYPE: Record<number, number> = Object.fromEntries(
  Object.entries(DATA_LAYOUT_ID).map(([t, l]) => [l, Number(t)]),
);

export function isDataChartType(chartType: number): boolean {
  return DATA_LAYOUT_ID[Number(chartType)] !== undefined;
}

/** Category-axis `gapWidth` the trial writes per layout (0 = no axis). */
export const DATA_CAT_GAP: Record<number, number> = {
  16: 0.06,
  17: 0.06,
  22: 0.5,
};
