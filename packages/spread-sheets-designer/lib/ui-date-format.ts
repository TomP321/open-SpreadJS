import dayjs from 'dayjs';
import type { GCRoot } from './core-internals.ts';

interface UiDateFormats {
  date: string;
  time: string;
}

const FALLBACK_FORMATS: UiDateFormats = { date: 'M/D/YYYY', time: 'h:mm A' };

/** Use the same active culture as the other Designer date previews. */
export function uiDateFormats(gc: GCRoot | undefined): UiDateFormats {
  try {
    const manager = gc?.Spread?.Common?.CultureManager;
    const formats = manager?.getCultureInfo(manager.culture())?.DateTimeFormat;
    return {
      date:
        formats?.shortDatePattern?.replace(/yyyy|dd|d/g, (token) =>
          token.toUpperCase(),
        ) ?? FALLBACK_FORMATS.date,
      time:
        formats?.shortTimePattern?.replace(/tt/g, 'A') ?? FALLBACK_FORMATS.time,
    };
  } catch {
    return FALLBACK_FORMATS;
  }
}

export function formatThreadTimestamp(
  value: Date | string,
  gc: GCRoot | undefined,
): string {
  const timestamp = dayjs(value ?? NaN).locale('en');
  const formats = uiDateFormats(gc);
  return timestamp.isValid()
    ? timestamp.format(`${formats.date} ${formats.time}`)
    : 'Invalid Date';
}
