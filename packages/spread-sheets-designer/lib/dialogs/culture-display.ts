import dayjs, { type Dayjs } from 'dayjs';

interface CultureInfo {
  DateTimeFormat?: { shortDatePattern?: string };
}

interface CultureManager {
  culture?: () => string;
  getCultureInfo?: (name: string) => CultureInfo | null | undefined;
  cultureInfo?: (name: string) => CultureInfo | null | undefined;
}

interface CultureRoot {
  Spread?: { Common?: { CultureManager?: CultureManager } };
}

function cultureManager(gc: unknown): CultureManager | undefined {
  // The injected workbook namespace may also come from another compatible implementation.
  return (gc as CultureRoot | undefined)?.Spread?.Common?.CultureManager;
}

function cultureName(manager: CultureManager | undefined): string {
  try {
    return manager?.culture?.() ?? 'en-US';
  } catch {
    return 'en-US';
  }
}

const SHORT_DATE_TOKENS: Record<string, string> = {
  yyyy: 'YYYY',
  MM: 'MM',
  M: 'M',
  dd: 'DD',
  d: 'D',
};

/** Format the Header/Footer preview date using the workbook's short date pattern. */
export function cultureDateLabel(
  gc: unknown,
  date: Date | Dayjs = dayjs(),
): string {
  const manager = cultureManager(gc);
  const name = cultureName(manager);
  let pattern = 'M/d/yyyy';
  try {
    const info =
      manager?.getCultureInfo?.(name) ?? manager?.cultureInfo?.(name);
    pattern = info?.DateTimeFormat?.shortDatePattern ?? pattern;
  } catch {
    // A workbook without registered culture information uses the default.
  }
  const localDate = dayjs(date);
  // Convert only the numeric culture tokens (not literal text or separators).
  return pattern.replace(/yyyy|MM|M|dd|d/g, (token) =>
    localDate.format(SHORT_DATE_TOKENS[token]),
  );
}

/** Localized read-only zoom label; the command still receives integer percent points. */
export function culturePercentLabel(gc: unknown, percent: number): string {
  const name = cultureName(cultureManager(gc));
  try {
    return new Intl.NumberFormat([name, 'en-US'], { style: 'percent' }).format(
      percent / 100,
    );
  } catch {
    // Workbook cultures can have custom names that are not valid BCP 47 tags.
    return new Intl.NumberFormat('en-US', { style: 'percent' }).format(
      percent / 100,
    );
  }
}
