import { calendarCycle } from './fill-auto.ts';
export function seriesValue(values: unknown[], index: number): unknown {
  if (values.length > 1 && values.every((v) => typeof v === 'number'))
    return Number(values[0]) + index * (Number(values[1]) - Number(values[0]));
  if (values.every((v) => v instanceof Date)) {
    const first = values[0].getTime();
    return new Date(
      first +
        index * (values.length > 1 ? values[1].getTime() - first : 86400000),
    );
  }
  // TASK 155 item 4 (trial `ui.fill_mon_*` probes, `.probe/t155`): a dragged line of month or
  // weekday names (full or abbreviated) continues along the calendar list in both directions.
  const list = calendarCycle(values);
  // A non-null calendarCycle guarantees that every source value is a string.
  if (list)
    return list[
      (((list.indexOf(values[0] as string) + index) % list.length) +
        list.length) %
        list.length
    ];
  return values[((index % values.length) + values.length) % values.length];
}
