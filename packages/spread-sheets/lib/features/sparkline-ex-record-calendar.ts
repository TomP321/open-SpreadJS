import type { Recorder } from './sparkline-ex-recorder-types.ts';
import { missing } from './sparkline-ex-recorder-types.ts';
import { scalarAt } from './sparkline-ex-slots.ts';
import { calendarValues } from './sparkline-ex-statistics.ts';
export const calendarRecorders: Record<string, Recorder> = {
  MONTHSPARKLINE: (slots) => ({
    emptyColor: missing(scalarAt(slots, 3)),
    endColor: missing(scalarAt(slots, 6)),
    middleColor: missing(scalarAt(slots, 5)),
    month: scalarAt(slots, 1),
    startColor: missing(scalarAt(slots, 4)),
    values: calendarValues(
      slots.rows(2),
      Number(scalarAt(slots, 0)),
      Number(scalarAt(slots, 1)),
    ),
    year: scalarAt(slots, 0),
  }),
  YEARSPARKLINE: (slots) => ({
    emptyColor: missing(scalarAt(slots, 2)),
    endColor: missing(scalarAt(slots, 5)),
    middleColor: missing(scalarAt(slots, 4)),
    startColor: missing(scalarAt(slots, 3)),
    values: calendarValues(slots.rows(1), Number(scalarAt(slots, 0))),
    year: scalarAt(slots, 0),
  }),
};
