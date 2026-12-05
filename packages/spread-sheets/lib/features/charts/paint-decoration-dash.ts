/** Map a chartSpace `prstDash` index to a canvas dash pattern (PresetLineDashStyle). */
export function dashArray(prstDash: number | undefined): number[] {
  switch (Number(prstDash ?? 0)) {
    case 1:
      return [1, 2];
    case 2:
      return [4, 3];
    case 3:
      return [7, 3];
    case 4:
      return [4, 2, 1, 2];
    case 5:
      return [7, 2, 1, 2];
    case 6:
      return [7, 2, 1, 2, 1, 2];
    case 7:
      return [3, 2];
    case 8:
      return [1, 2]; // sysDot — the trial's default trendline
    case 9:
      return [3, 2, 1, 2];
    case 10:
      return [3, 2, 1, 2, 1, 2];
    default:
      return [];
  }
}
