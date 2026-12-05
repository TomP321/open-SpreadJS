/** Parses common date/time text into a reference-compatible serial number. */
export function parseDateText(input: string): number | undefined {
  const text = input.trim();
  if (!text) return undefined;
  const timeMatch =
    /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?\s*(am|pm)?$/i.exec(text);
  if (timeMatch) {
    let hours = Number(timeMatch[1]);
    const minutes = Number(timeMatch[2]);
    const seconds = Number(timeMatch[3] ?? 0);
    const fraction = timeMatch[4] ? Number('0.' + timeMatch[4]) : 0;
    const meridiem = timeMatch[5]?.toLowerCase();
    if (meridiem === 'pm' && hours < 12) hours += 12;
    if (meridiem === 'am' && hours === 12) hours = 0;
    if (minutes > 59 || seconds > 59 || hours > 23) return undefined;
    return (hours * 3600 + minutes * 60 + seconds + fraction) / 86400;
  }
  const patterns: {
    regexp: RegExp;
    map: (match: RegExpExecArray) => [number, number, number];
  }[] = [
    {
      regexp: /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/,
      map: (m) => [Number(m[1]), Number(m[2]), Number(m[3])],
    },
    {
      regexp: /^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/,
      map: (m) => [normalizeYear(Number(m[3])), Number(m[1]), Number(m[2])],
    },
    {
      regexp: /^(\d{1,2})[-/](\d{1,2})$/,
      map: (m) => [new Date().getFullYear(), Number(m[1]), Number(m[2])],
    },
  ];
  for (const pattern of patterns) {
    const match = pattern.regexp.exec(text);
    if (!match) continue;
    const [year, month, day] = pattern.map(match);
    if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCMonth() !== month - 1) return undefined;
    return (date.getTime() - Date.UTC(1899, 11, 30)) / 86400000;
  }
  return undefined;
}

function normalizeYear(year: number): number {
  if (year < 100) return year < 30 ? 2000 + year : 1900 + year;
  return year;
}
