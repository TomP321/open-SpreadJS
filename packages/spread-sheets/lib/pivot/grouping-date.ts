import type { DateGroupSpec, DerivedColumn } from './grouping-model.ts';
import {
  MONTHS,
  usDate,
  isoLocal,
  dayOf,
  epochOf,
  groupNameOf,
} from './grouping-date-utils.ts';
import { escapeLabel } from './grouping-label.ts';
/**
 * Date grouping of one origin column. `unit`: 3 days, 4 months, 5 quarters,
 * 6 years (GC.Pivot.DateGroupType). Start/end default to the data min/max,
 * like the trial's auto behaviour.
 */
export function buildDateGroups(
  values: unknown[],
  unit: number,
  spec: DateGroupSpec,
): DerivedColumn {
  let min: Date | undefined;
  let max: Date | undefined;
  for (const value of values) {
    let time = NaN;
    if (value instanceof Date) time = value.getTime();
    else if (value != null && value !== '') time = Date.parse(String(value));
    if (Number.isNaN(time)) continue;
    const date = new Date(time);
    if (!min || time < min.getTime()) min = date;
    if (!max || time > max.getTime()) max = date;
  }
  if (!min || !max) {
    return {
      column: values.map(() => null),
      items: [],
      fieldGroup: {
        base: 0,
        groupItems: [],
        hasRangeGroup: true,
        groupBy: groupNameOf(unit),
      },
    };
  }
  const start = spec.start instanceof Date ? spec.start : min;
  const end = spec.end instanceof Date ? spec.end : max;
  const items = [`<${usDate(start)}`];
  const buckets: { test: (date: Date) => boolean }[] = [
    {
      test: (date) =>
        date.getTime() <
        new Date(
          start.getFullYear(),
          start.getMonth(),
          start.getDate(),
        ).getTime(),
    },
  ];
  const push = (label: string, test: (date: Date) => boolean): void => {
    items.push(label);
    buckets.push({ test });
  };
  switch (unit) {
    case 6:
      for (let year = start.getFullYear(); year <= end.getFullYear(); year++)
        push(String(year), (date) => date.getFullYear() === year);
      break;
    case 5:
      for (let quarter = 0; quarter < 4; quarter++) {
        push(
          `Qtr${quarter + 1}`,
          (date) =>
            Math.floor(date.getMonth() / 3) === quarter &&
            date.getTime() >=
              new Date(
                start.getFullYear(),
                start.getMonth(),
                start.getDate(),
              ).getTime() &&
            date.getTime() <=
              new Date(
                end.getFullYear(),
                end.getMonth(),
                end.getDate(),
                23,
                59,
                59,
              ).getTime(),
        );
      }
      break;
    case 4:
      for (let month = 0; month < 12; month++)
        push(MONTHS[month]!, (date) => date.getMonth() === month);
      break;
    default: {
      const interval = Math.max(1, Math.trunc(spec.groupInterval ?? 1));
      const startTime = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate(),
      ).getTime();
      const days = Math.max(
        0,
        Math.floor(
          (new Date(
            end.getFullYear(),
            end.getMonth(),
            end.getDate(),
          ).getTime() -
            startTime) /
            86400000,
        ),
      );
      for (let offset = 0; offset <= days; offset += interval) {
        const bucketStart = new Date(startTime + offset * 86400000);
        const bucketEnd = new Date(
          bucketStart.getTime() + (interval - 1) * 86400000,
        );
        const label =
          interval === 1
            ? `${bucketStart.getDate()}-${MONTHS[bucketStart.getMonth()]}`
            : `${usDate(bucketStart)} - ${usDate(bucketEnd)}`;
        push(
          label,
          (date) =>
            dayOf(date) >= dayOf(bucketStart) &&
            dayOf(date) <= dayOf(bucketEnd),
        );
      }
    }
  }
  const endTime = new Date(
    end.getFullYear(),
    end.getMonth(),
    end.getDate(),
    23,
    59,
    59,
  ).getTime();
  items.push(`>${usDate(end)}`);
  buckets.push({ test: (date) => date.getTime() > endTime });
  const column = values.map((value) => {
    const time = epochOf(value);
    if (time == null) return null;
    const date = new Date(time);
    for (let i = 1; i < buckets.length; i++)
      if (buckets[i]!.test(date)) return items[i]!;
    return items[0]!;
  });
  const fieldGroup: Record<string, unknown> = {
    startDate: isoLocal(start),
    endDate: isoLocal(end),
    autoStart: spec.start === undefined,
    autoEnd: spec.end === undefined,
    groupBy: groupNameOf(unit),
    base: 0,
    hasRangeGroup: true,
    groupItems: items.map((label) => ({
      type: 's',
      value: escapeLabel(label),
    })),
  };
  return { column, items, fieldGroup, start, end };
}
