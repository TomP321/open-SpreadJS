const DAY = 86400000;
/**
 * Date <-> serial conversion matching the official engine exactly (TASK 115 probe on the
 * live trial, 2026-11-25): the epoch is `1899-12-30` for EVERY serial — the 1900
 * leap-year fiction is NOT special-cased. Probed pairs (serial -> local date, and the
 * trial's export of a Date -> serial): 0.5 -> 30/12/1899 12:00; 1 -> 31/12/1899;
 * 2 -> 01/01/1900; 59 -> 27/02/1900; 60 -> 28/02/1900; 61 -> 01/03/1900;
 * Date(1900,0,1) -> 2; Date(1900,1,28) -> 60; Date(2024,2,5,14,30) -> 45356.6041666.
 * The arithmetic runs over UTC calendar fields (no DST drift), then maps the fields to
 * local time — like the trial.
 */
export function dateToSerial(date: Date): number {
  const ms = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
  return (ms - Date.UTC(1899, 11, 30)) / DAY;
}
export function serialToDate(serial: number): Date {
  const date = new Date(Date.UTC(1899, 11, 30) + serial * DAY);
  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    date.getUTCMilliseconds(),
  );
}
/**
 * TASK 124 (measured on the paired official page): the trial renders date serials with the
 * plain 1899-12-30 epoch, while the bundled `ssf` engine assumes the fictional Excel 1900
 * calendar. Feeding `ssf` a serial one lower for serials < 61 reproduces the trial for every
 * date before 1900-03-01 (serial 0 -> 12/30/1899, 1 -> 12/31/1899, 60 -> 2/28/1900).
 * Time-only codes ([h]:mm:ss, mm:ss.0, …) never get the shift: the shift belongs to the
 * date epoch, and shifting a pure time serial would wrap it negative (TASK 126 fix of the
 * TASK 124 helper — measured: `hh:mm:ss` on 0.5 -> `12:00:00`, `[h]:mm:ss` on 1.5 -> `36:00:00`).
 */
export function dateSerialForSSF(serial: number, formatCode?: string): number {
  if (formatCode !== undefined && !hasDateToken(formatCode)) return serial;
  return serial < 61 ? serial - 1 : serial;
}
/** `true` when a format section carries a year/day date token (quote/bracket aware). */
function hasDateToken(section: string): boolean {
  let quoted = false,
    escaped = false,
    bracket = false;
  for (const char of section) {
    if (escaped) {
      escaped = false;
      continue;
    }
    switch (char) {
      case '\\':
        escaped = true;
        break;
      case '"':
        quoted = !quoted;
        break;
      case '[':
        bracket = true;
        break;
      case ']':
        bracket = false;
        break;
      default:
        if (
          !quoted &&
          !bracket &&
          (char === 'd' || char === 'D' || char === 'y' || char === 'Y')
        )
          return true;
    }
  }
  return false;
}
