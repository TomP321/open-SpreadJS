import type { JsonRecord } from './types.ts';
import type { ChartLike } from './series.ts';

export function seriesFillToken(
  chart: ChartLike,
  ser: JsonRecord,
  group: JsonRecord,
): string {
  void group;
  // The trial ignores custom palette entries for theme scheme 0 (bars keep
  // their accent colours); explicit entries only recolor non-zero schemes.
  const schemeIdx = Number(chart._space.colorScheme?.[0] ?? 0);
  const list: string[] | null =
    schemeIdx !== 0 && chart._space.colorScheme?.[1]?.length
      ? chart._space.colorScheme[1]
      : null;
  if (ser.spPr?.solidFill) {
    const fill = ser.spPr.solidFill;
    // A palette-default accent fill follows the current colour scheme (trial
    // behaviour: `colorScheme()` recolours series that were never edited).
    const isDefaultAccent =
      fill.schemeClr &&
      fill.schemeClr.lumMod === undefined &&
      Number(fill.schemeClr.val) === 3 + ((Number(ser.idx ?? 0) % 6) + 1);
    if (!(isDefaultAccent && list)) {
      // ChartSpace stores RGB channels as an array; keep the raw join without coercion or validation.
      if (fill.srgbClr)
        return `rgb(${(fill.srgbClr.val as number[]).join(',')})`;
      if (fill.schemeClr) {
        const map: Record<number, string> = {
          4: 'accent 1',
          5: 'accent 2',
          6: 'accent 3',
          7: 'accent 4',
          8: 'accent 5',
          9: 'accent 6',
        };
        return `${map[Number(fill.schemeClr.val)] ?? 'accent 1'} ${(fill.schemeClr.lumOff?.[0] ?? 0) / 1000 || (fill.schemeClr.lumMod?.[0] !== undefined ? -(100 - fill.schemeClr.lumMod[0] / 1000) : 0)}`;
      }
    }
  }
  return list
    ? list[Number(ser.idx ?? 0) % list.length]
    : `accent ${(Number(ser.idx ?? 0) % 6) + 1} 0`;
}
