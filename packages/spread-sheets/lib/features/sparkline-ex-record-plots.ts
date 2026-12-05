import type { Recorder } from './sparkline-ex-recorder-types.ts';
import { flatAt, scalarAt } from './sparkline-ex-slots.ts';
import { missing } from './sparkline-ex-recorder-types.ts';
export const plotRecorders: Record<string, Recorder> = {
  AREASPARKLINE: (slots) => ({
    points: flatAt(slots, 0),
    mini: missing(scalarAt(slots, 1)),
    maxi: missing(scalarAt(slots, 2)),
    line1: missing(scalarAt(slots, 3)),
    line2: missing(scalarAt(slots, 4)),
    colorPositive: missing(scalarAt(slots, 5)),
    colorNegative: missing(scalarAt(slots, 6)),
  }),
  HBARSPARKLINE: (slots) => ({
    value: scalarAt(slots, 0),
    colorScheme: missing(scalarAt(slots, 1)),
    axisVisible: missing(scalarAt(slots, 2)),
    barHeight: missing(scalarAt(slots, 3)),
  }),
  VBARSPARKLINE: (slots) => ({
    value: scalarAt(slots, 0),
    colorScheme: missing(scalarAt(slots, 1)),
    axisVisible: missing(scalarAt(slots, 2)),
    barWidth: missing(scalarAt(slots, 3)),
  }),
  PIESPARKLINE: (slots) => {
    const values: number[] = [],
      colors: string[] = [];
    for (let index = 0; index < slots.count(); index++)
      for (const value of flatAt(slots, index)) {
        if (typeof value === 'number' && Number.isFinite(value))
          values.push(value);
        else if (typeof value === 'string') colors.push(value);
      }
    return { colors, values };
  },
};
