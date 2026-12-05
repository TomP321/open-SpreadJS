import { CultureManager } from '../culture.ts';

/** Format a Date with the current culture's short date/short time pattern
 *  (`DateTimeFormat.shortDatePattern` / `shortTimePattern`, .NET-style tokens).
 *  Header/footer `&D`/`&T` follow the workbook culture, not the browser locale
 *  (TASK 117: an Italian user sees `27/11/2026`, not `11/27/2026`). Trial
 *  probes `cx2-*`/`cx3-*`/`cx4-*`: only `shortDatePattern`/`shortTimePattern`
 *  are consulted (`longDatePattern`, `fullDateTimePattern` and
 *  `defaultDatePattern` are ignored); a registered culture with an empty
 *  `CultureInfo` formats with its constructor defaults `MM/dd/yyyy`/`HH:mm`;
 *  an unregistered culture name falls back to that same built-in base (no
 *  `en-gb`→`en` or `it-it`→`it` prefix chain). */
export function cultureDateTimeText(
  date: Date,
  patternKey: string,
  fallback: string,
): string {
  const culture = CultureManager.getCultureInfo(CultureManager.culture());
  const dateTimeFormat = culture?.DateTimeFormat;
  // The culture's dynamically named format is a pattern string; preserve the existing fallback for missing keys.
  const pattern =
    (dateTimeFormat?.[patternKey] as string | undefined) ?? fallback;
  const months = dateTimeFormat?.monthNames ?? [];
  const abbreviatedMonths = dateTimeFormat?.abbreviatedMonthNames ?? [];
  const days = dateTimeFormat?.dayNames ?? [];
  const abbreviatedDays = dateTimeFormat?.abbreviatedDayNames ?? [];
  const pad = (n: number) => String(n).padStart(2, '0');
  const hours12 = date.getHours() % 12 || 12;
  return pattern.replace(
    /yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|HH|H|hh|h|mm|m|ss|s|tt/g,
    (token) => {
      switch (token) {
        case 'yyyy':
          return String(date.getFullYear());
        case 'yy':
          return pad(date.getFullYear() % 100);
        case 'MMMM':
          return months[date.getMonth()] ?? '';
        case 'MMM':
          return abbreviatedMonths[date.getMonth()] ?? '';
        case 'MM':
          return pad(date.getMonth() + 1);
        case 'M':
          return String(date.getMonth() + 1);
        case 'dddd':
          return days[date.getDay()] ?? '';
        case 'ddd':
          return abbreviatedDays[date.getDay()] ?? '';
        case 'dd':
          return pad(date.getDate());
        case 'd':
          return String(date.getDate());
        case 'HH':
          return pad(date.getHours());
        case 'H':
          return String(date.getHours());
        case 'hh':
          return pad(hours12);
        case 'h':
          return String(hours12);
        case 'mm':
          return pad(date.getMinutes());
        case 'm':
          return String(date.getMinutes());
        case 'ss':
          return pad(date.getSeconds());
        case 's':
          return String(date.getSeconds());
        default: {
          const pm = date.getHours() >= 12;
          const designator = pm
            ? dateTimeFormat?.pmDesignator
            : dateTimeFormat?.amDesignator;
          return designator ?? (pm ? 'PM' : 'AM');
        }
      }
    },
  );
}
