import type { PastedValue } from './paste-excel-types.ts';

const DATE_MDY =
  /^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([AP]M))?)?$/i;
const DATE_MD = /^(\d{1,2})-(\d{1,2})$/;
const TIME = /^(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([AP]M))?$/i;

/** `3:45 PM` → the fraction of a day the trial stores (the time sits on the epoch day 1899-12-30). */
function timeFraction(text: string): number | undefined {
  const match = TIME.exec(text.trim());
  if (!match) return undefined;
  let hour = Number(match[1]);
  const minute = Number(match[2]),
    second = Number(match[3] ?? 0),
    meridiem = match[4]?.toUpperCase();
  if (meridiem) {
    if (hour < 1 || hour > 12) return undefined;
    hour = (hour % 12) + (meridiem === 'PM' ? 12 : 0);
  }
  if (hour > 23 || minute > 59 || second > 59) return undefined;
  return (hour * 3600 + minute * 60 + second) / 86400;
}

export function detectPastedDateOrText(
  value: string,
  text: string,
): PastedValue | undefined {
  const date = DATE_MDY.exec(value);
  if (date) {
    const month = Number(date[1]),
      day = Number(date[2]);
    let year = Number(date[3]);
    if (year < 100) year += year < 30 ? 2000 : 1900;
    if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
    let hour = 0;
    if (date[4] !== undefined)
      hour = (Number(date[4]) % 12) + (/pm$/i.test(date[7] ?? '') ? 12 : 0);
    const stamp = new Date(
      year,
      month - 1,
      day,
      hour,
      Number(date[5] ?? 0),
      Number(date[6] ?? 0),
    );
    if (stamp.getMonth() !== month - 1 || stamp.getDate() !== day)
      return undefined;
    // Measured: the trial caches `M/d/yyyy h:mm` for `12/31/2024 3:45 PM` (no `tt`), unlike the
    // time-only case, which keeps the meridiem (`h:mm tt`).
    let time = '';
    if (date[4] !== undefined)
      time = date[6] !== undefined ? 'h:mm:ss' : 'h:mm';
    return { value: stamp, formatter: time ? `M/d/yyyy ${time}` : 'M/d/yyyy' };
  }
  const shortDate = DATE_MD.exec(value);
  if (shortDate) {
    // `10-5` is 5 October of the current year for the trial (en-US m-d)
    const month = Number(shortDate[1]),
      day = Number(shortDate[2]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
    const year = new Date().getFullYear();
    const stamp = new Date(year, month - 1, day);
    if (stamp.getMonth() !== month - 1) return undefined;
    return { value: stamp, formatter: 'd-mmm' };
  }
  const clock = timeFraction(value);
  if (clock !== undefined && /[APap][Mm]$/.test(value)) {
    const seconds = Math.round(clock * 86400);
    // Built here, not through the shared editor parser: the trial stores `3:45 PM` as the serial
    // 0.65625, i.e. the time lands on the epoch DAY itself (1899-12-30 — TASK 115 re-measured the
    // trial's epoch: serial 1 = 1899-12-31, serial 0.5 = 1899-12-30 12:00). `dateToSerial` turns
    // exactly this civil instant into that serial. (TASK 112 measured the same 0.65625; the day
    // moved when the epoch was corrected, the trial's reported value did not.)
    return {
      value: new Date(
        1899,
        11,
        30,
        Math.floor(seconds / 3600),
        Math.floor(seconds / 60) % 60,
        seconds % 60,
      ),
      formatter: /:\d{2}:\d{2}/.test(value) ? 'h:mm:ss tt' : 'h:mm tt',
    };
  }
  // Number-shaped text the strict en-US rules reject (`1.234,56`, `1.234.567`) stays TEXT on the trial.
  if (
    /^[+-]?[\d$,.]+$/.test(value) &&
    !/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value)
  )
    return { value: text, formatter: '' };
  return undefined;
}
