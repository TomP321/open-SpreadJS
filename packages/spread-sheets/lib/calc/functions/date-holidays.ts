import { Args, EvalContext, raiseError } from '../evaluate.ts';
import { entries } from './common.ts';
import { isError } from '../values.ts';
import { daySerial } from './date-arguments.ts';
import { parseDateText } from './text-date-parser.ts';

export function weekendMask(code: number | string): boolean[] {
  // Mask indexed by UTC day (0 = Sunday).
  const masks: Record<number, boolean[]> = {
    1: [true, false, false, false, false, false, true],
    2: [true, true, false, false, false, false, false],
    3: [false, true, true, false, false, false, false],
    4: [false, false, true, true, false, false, false],
    5: [false, false, false, true, true, false, false],
    6: [false, false, false, false, true, true, false],
    7: [false, false, false, false, false, true, true],
    11: [true, false, false, false, false, false, false],
    12: [false, true, false, false, false, false, false],
    13: [false, false, true, false, false, false, false],
    14: [false, false, false, true, false, false, false],
    15: [false, false, false, false, true, false, false],
    16: [false, false, false, false, false, true, false],
    17: [false, false, false, false, false, false, true],
  };
  if (typeof code === 'string') {
    const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    const mask = [false, false, false, false, false, false, false];
    const normalized = code.toLowerCase();
    if (normalized.length !== 7 || !/^[01]{7}$/.test(normalized))
      throw new RangeError('Invalid weekend string');
    for (let index = 0; index < 7; index++) {
      if (normalized[index] === '1') {
        // String order is Monday..Sunday.
        const day = (index + 1) % 7;
        void days;
        mask[day] = true;
      }
    }
    return mask;
  }
  return masks[code] ?? masks[1]!;
}

export function isWeekend(date: Date, mask: boolean[]): boolean {
  return mask[date.getDay()]!;
}

export function holidaySet(
  args: Args,
  ctx: EvalContext,
  index: number,
): Set<number> {
  const set = new Set<number>();
  if (args.isMissing(index)) return set;
  for (const entry of entries(args, ctx, index)) {
    const value = entry.value;
    if (isError(value)) raiseError(value);
    if (value instanceof Date) set.add(daySerial(value));
    else if (typeof value === 'number') set.add(Math.floor(value));
    else if (typeof value === 'string') {
      const serial = parseDateText(value);
      if (serial !== undefined) set.add(Math.floor(serial));
    }
  }
  return set;
}
