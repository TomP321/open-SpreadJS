export function typeDefaultLabelPosition(chartType: number): number {
  if (chartType === 10 || chartType === 3) return 0;
  if (
    chartType === 9 ||
    chartType === 26 ||
    (chartType >= 24 && chartType <= 28)
  )
    return 7;
  if (chartType === 1 || (chartType >= 33 && chartType <= 36)) return 7;
  if (chartType === 8 || chartType === 37 || chartType === 38) return 2; // area: getter default
  return 6;
}

/**
 * Trial-measured position normalisation: each family rejects the positions it
 * cannot render and maps them onto a supported one (the JSON is written with
 * the MAPPED value; `undefined` means the trial omits `dLblPos` entirely).
 */
const POSITION_BY_TYPE: Record<number, Record<number, number> | null> = {
  // column family (clustered/stacked/100%)
  12: { 0: 6, 1: 6, 5: 4, 7: 6, 8: 6 },
  13: { 0: 6, 1: 6, 5: 4, 7: 6, 8: 6 },
  14: { 0: 6, 1: 6, 5: 4, 7: 6, 8: 6 },
  60: { 0: 6, 1: 6, 5: 4, 7: 6, 8: 6 },
  // horizontal bar family
  18: { 0: 6, 1: 6, 5: 4, 7: 4, 8: 4 },
  19: { 0: 6, 1: 6, 5: 4, 7: 4, 8: 4 },
  20: { 0: 6, 1: 6, 5: 4, 7: 4, 8: 4 },
  // line family
  9: { 0: 7, 4: 2, 6: 2 },
  26: { 0: 7, 4: 2, 6: 2 },
  24: { 0: 7, 4: 2, 6: 2 },
  27: { 0: 7, 4: 2, 6: 2 },
  25: { 0: 7, 4: 2, 6: 2 },
  28: { 0: 7, 4: 2, 6: 2 },
  // scatter family
  1: { 0: 7, 6: 2 },
  33: { 0: 7, 6: 2 },
  34: { 0: 7, 6: 2 },
  35: { 0: 7, 6: 2 },
  36: { 0: 7, 6: 2 },
  // pie family
  10: { 1: 0, 3: 0, 8: 6 },
  3: { 1: 0, 3: 0, 8: 6 },
  // area family: the trial never writes dLblPos
  8: null,
  37: null,
  38: null,
};

export function normalizeLabelPosition(
  chartType: number,
  position: number,
): number | undefined {
  const map = POSITION_BY_TYPE[Number(chartType)];
  if (map === undefined) return position;
  if (map === null) return undefined;
  return map[position] ?? position;
}
